"""
Shared FastAPI dependencies:
  - get_clerk_user  →  verifies the Clerk JWT and returns the user payload
  - RateLimiter     →  simple in-memory token-bucket per user (Arcjet not yet
                       available as a Python SDK, so we implement it ourselves)
"""

import time
from collections import defaultdict
from threading import Lock
from typing import Annotated, Optional

import httpx
from fastapi import Depends, Header, HTTPException, status
from app.config import settings


# ── Clerk JWT verification ────────────────────────────────────────────────────

CLERK_JWKS_URL = "https://api.clerk.dev/v1/jwks"
_jwks_cache: Optional[dict] = None


async def _get_jwks() -> dict:
    global _jwks_cache
    if _jwks_cache:
        return _jwks_cache
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            CLERK_JWKS_URL,
            headers={"Authorization": f"Bearer {settings.CLERK_SECRET_KEY}"},
        )
        resp.raise_for_status()
        _jwks_cache = resp.json()
        return _jwks_cache


async def get_clerk_user(
    authorization: Annotated[str | None, Header()] = None,
) -> dict:
    """
    Validates the Clerk session token passed as `Authorization: Bearer <token>`.
    Returns the decoded JWT payload dict, e.g. { "sub": "<clerkUserId>", ... }.
    Raises HTTP 401 if missing or invalid.
    """
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid Authorization header",
        )

    token = authorization.removeprefix("Bearer ").strip()

    try:
        from jose import jwt as jose_jwt

        jwks = await _get_jwks()
        # Extract kid from unverified header
        unverified = jose_jwt.get_unverified_header(token)
        matching_key = next(
            (k for k in jwks.get("keys", []) if k["kid"] == unverified.get("kid")),
            None,
        )
        if not matching_key:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED, detail="Unknown signing key"
            )

        payload = jose_jwt.decode(
            token,
            matching_key,
            algorithms=["RS256"],
            options={"verify_aud": False},
        )
        return payload

    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid token: {exc}",
        ) from exc


ClerkUser = Annotated[dict, Depends(get_clerk_user)]


# ── In-memory token-bucket rate limiter ──────────────────────────────────────

class _Bucket:
    __slots__ = ("tokens", "last_refill")

    def __init__(self, capacity: int) -> None:
        self.tokens: float = capacity
        self.last_refill: float = time.monotonic()


class RateLimiter:
    """
    Token-bucket rate limiter keyed by user ID.

    Args:
        capacity:    max tokens (burst size)
        refill_rate: tokens added per second
    """

    def __init__(self, capacity: int, refill_rate: float) -> None:
        self._capacity = capacity
        self._refill_rate = refill_rate
        self._buckets: dict[str, _Bucket] = defaultdict(lambda: _Bucket(capacity))
        self._lock = Lock()

    def is_allowed(self, user_id: str) -> bool:
        with self._lock:
            bucket = self._buckets[user_id]
            now = time.monotonic()
            elapsed = now - bucket.last_refill
            bucket.tokens = min(
                self._capacity, bucket.tokens + elapsed * self._refill_rate
            )
            bucket.last_refill = now

            if bucket.tokens >= 1:
                bucket.tokens -= 1
                return True
            return False

    def __call__(self, user: ClerkUser) -> None:
        """Use as a FastAPI dependency — raises 429 if rate-limited."""
        user_id: str = user.get("sub", "")
        if not self.is_allowed(user_id):
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Too many requests. Please try again later.",
            )


# Pre-built limiters used across routers
booking_rate_limit = RateLimiter(capacity=5, refill_rate=5 / 3600)
withdrawal_rate_limit = RateLimiter(capacity=3, refill_rate=3 / 3600)
