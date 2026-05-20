
from datetime import datetime

from app.database import db
from app.config import settings


async def approve_payout(payout_id: str, admin_password: str) -> dict:
    if not admin_password:
        raise ValueError("Password required")

    if admin_password != settings.ADMIN_PAYOUT_PASSWORD:
        raise PermissionError("Incorrect password")

    payout = await db.payout.find_unique(where={"id": payout_id})
    if not payout:
        raise LookupError("Payout not found")
    if payout.status == "PROCESSED":
        raise ValueError("Already processed")

    await db.payout.update(
        where={"id": payout_id},
        data={
            "status": "PROCESSED",
            "processedAt": datetime.utcnow(),
            "processedBy": "admin",
        },
    )

    return {"success": True}


async def get_payout(payout_id: str) -> dict:
    payout = await db.payout.find_unique(
        where={"id": payout_id},
        include={"interviewer": {"select": {"name": True, "email": True}}},
    )
    if not payout:
        raise LookupError("Payout not found")
    return payout.model_dump()
