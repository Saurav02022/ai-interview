
from app.database import db


PLAN_CREDITS = {"pro": 15, "starter": 5, "free": 1}


async def get_current_user(clerk_user_id: str) -> dict | None:
    user = await db.user.find_unique(
        where={"clerkUserId": clerk_user_id},
        include={"availabilities": False},
    )
    return user.model_dump() if user else None


async def upsert_user(
    clerk_user_id: str,
    name: str,
    email: str,
    image_url: str,
    plan: str = "free",
) -> dict:
    """
    Creates the user on first login or refreshes their name / image.
    Also allocates monthly credits when the plan changes or a new month begins.
    """
    from datetime import datetime

    credits = PLAN_CREDITS.get(plan, 1)

    existing = await db.user.find_unique(where={"clerkUserId": clerk_user_id})

    if existing:
        # Interviewers don't consume subscription credits
        if existing.role == "INTERVIEWER":
            return existing.model_dump()

        should_allocate = _should_allocate(existing, plan)
        if should_allocate:
            rolled = credits + (existing.credits or 0)
            updated = await db.user.update(
                where={"clerkUserId": clerk_user_id},
                data={
                    "credits": rolled,
                    "currentPlan": plan,
                    "creditsLastAllocatedAt": datetime.utcnow(),
                },
            )
            return updated.model_dump()

        return existing.model_dump()

    # New user
    created = await db.user.create(
        data={
            "clerkUserId": clerk_user_id,
            "name": name,
            "email": email,
            "imageUrl": image_url,
            "credits": credits,
            "currentPlan": plan,
            "creditsLastAllocatedAt": datetime.utcnow(),
        }
    )
    return created.model_dump()


def _should_allocate(user, current_plan: str) -> bool:
    from datetime import datetime

    if user.currentPlan != current_plan:
        return True
    if not user.creditsLastAllocatedAt:
        return True
    now = datetime.utcnow()
    last = user.creditsLastAllocatedAt
    return now.year > last.year or now.month > last.month
