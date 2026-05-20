from datetime import datetime
from typing import Optional

from app.database import db
from app.config import settings
from stream_chat import StreamChat


async def get_interviewer_profile(interviewer_id: str) -> dict | None:
    interviewer = await db.user.find_unique(
        where={"id": interviewer_id, "role": "INTERVIEWER"},
        include={
            "availabilities": {
                "where": {"status": "AVAILABLE"},
                "take": 1,
            },
            "bookingsAsInterviewer": {
                "where": {"status": "SCHEDULED"},
                "select": {"startTime": True, "endTime": True},
            },
        },
    )
    return interviewer.model_dump() if interviewer else None


async def book_slot(
    clerk_user_id: str,
    interviewer_id: str,
    start_time: str,
    end_time: str,
) -> dict:
    db_user = await db.user.find_unique(where={"clerkUserId": clerk_user_id})
    if not db_user or db_user.role != "INTERVIEWEE":
        raise ValueError("Only interviewees can book sessions")

    interviewer = await db.user.find_unique(where={"id": interviewer_id})
    if not interviewer or interviewer.role != "INTERVIEWER":
        raise ValueError("Interviewer not found")

    credits = interviewer.creditRate or 10
    if db_user.credits < credits:
        raise ValueError("Insufficient credits. Please upgrade your plan.")

    # Conflict check
    conflict = await db.booking.find_first(
        where={
            "interviewerId": interviewer_id,
            "status": "SCHEDULED",
            "startTime": {"lt": datetime.fromisoformat(end_time)},
            "endTime": {"gt": datetime.fromisoformat(start_time)},
        }
    )
    if conflict:
        raise ValueError("This slot was just booked. Please pick another.")

    # Create Stream call
    stream_call_id = await _create_stream_call(db_user, interviewer)

    # Atomic DB transaction
    booking = await db.booking.create(
        data={
            "intervieweeId": db_user.id,
            "interviewerId": interviewer_id,
            "startTime": datetime.fromisoformat(start_time),
            "endTime": datetime.fromisoformat(end_time),
            "status": "SCHEDULED",
            "creditsCharged": credits,
            "streamCallId": stream_call_id,
        }
    )

    await db.credittransaction.create(
        data={
            "userId": db_user.id,
            "amount": -credits,
            "type": "BOOKING_DEDUCTION",
            "bookingId": booking.id,
        }
    )

    await db.user.update(
        where={"id": db_user.id},
        data={"credits": {"decrement": credits}},
    )

    return {"success": True, "bookingId": booking.id, "streamCallId": stream_call_id}


async def _create_stream_call(db_user, interviewer) -> str:
    import time, random, string

    client = StreamChat(
        api_key=settings.NEXT_PUBLIC_STREAM_API_KEY,
        api_secret=settings.STREAM_SECRET_KEY,
    )

    client.upsert_users(
        [
            {
                "id": db_user.clerkUserId,
                "name": db_user.name or "Interviewee",
                "image": db_user.imageUrl or "",
                "role": "user",
            },
            {
                "id": interviewer.clerkUserId,
                "name": interviewer.name or "Interviewer",
                "image": interviewer.imageUrl or "",
                "role": "user",
            },
        ]
    )

    rand_suffix = "".join(random.choices(string.ascii_lowercase + string.digits, k=5))
    stream_call_id = f"mock_{int(time.time())}_{rand_suffix}"

    call = client.video.call("default", stream_call_id)
    call.get_or_create(
        data={
            "created_by_id": db_user.clerkUserId,
            "members": [
                {"user_id": db_user.clerkUserId, "role": "host"},
                {"user_id": interviewer.clerkUserId, "role": "host"},
            ],
            "settings_override": {
                "recording": {"mode": "available", "quality": "1080p"},
                "screensharing": {"enabled": True},
                "transcription": {"mode": "auto-on"},
            },
        }
    )

    return stream_call_id
