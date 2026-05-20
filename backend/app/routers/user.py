from fastapi import APIRouter, Query
from app.dependencies import ClerkUser
from app.services import user as user_service

router = APIRouter(prefix="/api/user", tags=["user"])


@router.get("/me")
async def get_me(current_user: ClerkUser):
    clerk_user_id: str = current_user["sub"]
    user = await user_service.get_current_user(clerk_user_id)
    if not user:
        return {"user": None}
    return {"user": user}


@router.post("/sync")
async def sync_user(
    current_user: ClerkUser,
    name: str = Query(...),
    email: str = Query(...),
    image_url: str = Query(""),
    plan: str = Query("free"),
):
    """Called by the frontend on every page load to keep the DB user in sync."""
    clerk_user_id: str = current_user["sub"]
    user = await user_service.upsert_user(
        clerk_user_id=clerk_user_id,
        name=name,
        email=email,
        image_url=image_url,
        plan=plan,
    )
    return {"user": user}
