
from app.database import db
from app.config import settings
from stream_chat import StreamChat


async def get_call_data(clerk_user_id: str, call_id: str) -> dict:
    booking = await db.booking.find_unique(
        where={"streamCallId": call_id},
        include={
            "interviewer": {
                "select": {
                    "id": True,
                    "clerkUserId": True,
                    "name": True,
                    "imageUrl": True,
                    "categories": True,
                }
            },
            "interviewee": {
                "select": {
                    "id": True,
                    "clerkUserId": True,
                    "name": True,
                    "imageUrl": True,
                }
            },
        },
    )

    if not booking:
        raise LookupError("Call not found")

    is_interviewer = booking.interviewer.clerkUserId == clerk_user_id
    is_interviewee = booking.interviewee.clerkUserId == clerk_user_id

    if not is_interviewer and not is_interviewee:
        raise PermissionError("Forbidden")

    client = StreamChat(
        api_key=settings.NEXT_PUBLIC_STREAM_API_KEY,
        api_secret=settings.STREAM_SECRET_KEY,
    )

    token = client.create_token(clerk_user_id)

    return {
        "token": token,
        "isInterviewer": is_interviewer,
        "booking": {
            "id": booking.id,
            "interviewer": booking.interviewer.model_dump(),
            "interviewee": booking.interviewee.model_dump(),
            "categories": booking.interviewer.categories,
            "startTime": booking.startTime.isoformat(),
            "endTime": booking.endTime.isoformat(),
        },
    }
