from fastapi import APIRouter
from app.dependencies import ClerkUser
from app.database import db

router = APIRouter(prefix="/api/appointments", tags=["appointments"])


@router.get("")
async def get_appointments(current_user: ClerkUser):
    clerk_user_id: str = current_user["sub"]

    db_user = await db.user.find_unique(where={"clerkUserId": clerk_user_id})
    if not db_user:
        return {"appointments": []}

    bookings = await db.booking.find_many(
        where={"intervieweeId": db_user.id},
        include={
            "interviewer": {
                "select": {
                    "name": True,
                    "imageUrl": True,
                    "email": True,
                    "title": True,
                    "company": True,
                    "categories": True,
                }
            },
            "feedback": True,
        },
        order={"startTime": "desc"},
    )

    return {"appointments": [b.model_dump() for b in bookings]}
