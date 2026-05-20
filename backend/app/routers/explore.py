from fastapi import APIRouter
from app.dependencies import ClerkUser
from app.database import db

router = APIRouter(prefix="/api/interviewers", tags=["explore"])


@router.get("")
async def list_interviewers(current_user: ClerkUser):
    clerk_user_id: str = current_user["sub"]

    interviewers = await db.user.find_many(
        where={
            "role": "INTERVIEWER",
            "clerkUserId": {"not": clerk_user_id},
        },
        include={
            "availabilities": {
                "where": {"status": "AVAILABLE"},
                "take": 1,
            }
        },
        order={"createdAt": "desc"},
    )

    return {"interviewers": [i.model_dump() for i in interviewers]}


@router.get("/{interviewer_id}")
async def get_interviewer_profile(interviewer_id: str, current_user: ClerkUser):
    from app.services.booking import get_interviewer_profile

    profile = await get_interviewer_profile(interviewer_id)
    if not profile:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Interviewer not found")
    return {"interviewer": profile}
