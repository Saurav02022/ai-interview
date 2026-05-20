from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.dependencies import ClerkUser
from app.database import db

router = APIRouter(prefix="/api/onboarding", tags=["onboarding"])


class OnboardingPayload(BaseModel):
    role: str
    title: str | None = None
    company: str | None = None
    yearsExp: int | None = None
    bio: str | None = None
    categories: list[str] | None = None


@router.post("")
async def complete_onboarding(payload: OnboardingPayload, current_user: ClerkUser):
    clerk_user_id: str = current_user["sub"]

    if payload.role not in ("INTERVIEWEE", "INTERVIEWER"):
        raise HTTPException(status_code=400, detail="Invalid role")

    if payload.role == "INTERVIEWER":
        missing = not all(
            [payload.title, payload.company, payload.yearsExp, payload.bio, payload.categories]
        )
        if missing:
            raise HTTPException(status_code=400, detail="Please fill in all required fields")

    update_data: dict = {"role": payload.role}
    if payload.role == "INTERVIEWER":
        update_data.update(
            {
                "title": payload.title,
                "company": payload.company,
                "yearsExp": payload.yearsExp,
                "bio": payload.bio,
                "categories": payload.categories,
            }
        )

    await db.user.update(where={"clerkUserId": clerk_user_id}, data=update_data)
    return {"success": True}
