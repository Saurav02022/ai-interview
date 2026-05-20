from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.dependencies import ClerkUser, booking_rate_limit
from app.services import booking as booking_service

router = APIRouter(prefix="/api/bookings", tags=["booking"])


class BookSlotPayload(BaseModel):
    interviewerId: str
    startTime: str
    endTime: str


@router.post("", dependencies=[Depends(booking_rate_limit)])
async def book_slot(payload: BookSlotPayload, current_user: ClerkUser):
    clerk_user_id: str = current_user["sub"]
    try:
        result = await booking_service.book_slot(
            clerk_user_id=clerk_user_id,
            interviewer_id=payload.interviewerId,
            start_time=payload.startTime,
            end_time=payload.endTime,
        )
        return result
    except PermissionError as e:
        raise HTTPException(status_code=403, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
