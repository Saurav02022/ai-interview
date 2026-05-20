from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.dependencies import ClerkUser, withdrawal_rate_limit
from app.services import dashboard as dashboard_service

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


class AvailabilityPayload(BaseModel):
    startTime: str
    endTime: str


class WithdrawalPayload(BaseModel):
    credits: int
    paymentMethod: str
    paymentDetail: str


@router.post("/availability")
async def set_availability(payload: AvailabilityPayload, current_user: ClerkUser):
    try:
        return await dashboard_service.set_availability(
            current_user["sub"], payload.startTime, payload.endTime
        )
    except PermissionError as e:
        raise HTTPException(status_code=403, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/availability")
async def get_availability(current_user: ClerkUser):
    try:
        return {"availability": await dashboard_service.get_availability(current_user["sub"])}
    except LookupError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/appointments")
async def get_appointments(current_user: ClerkUser):
    try:
        appts = await dashboard_service.get_interviewer_appointments(current_user["sub"])
        return {"appointments": appts}
    except LookupError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/stats")
async def get_stats(current_user: ClerkUser):
    try:
        return await dashboard_service.get_interviewer_stats(current_user["sub"])
    except LookupError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.post("/withdrawal", dependencies=[Depends(withdrawal_rate_limit)])
async def request_withdrawal(payload: WithdrawalPayload, current_user: ClerkUser):
    try:
        return await dashboard_service.request_withdrawal(
            clerk_user_id=current_user["sub"],
            credits=payload.credits,
            payment_method=payload.paymentMethod,
            payment_detail=payload.paymentDetail,
        )
    except PermissionError as e:
        raise HTTPException(status_code=403, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/withdrawal/history")
async def get_withdrawal_history(current_user: ClerkUser):
    try:
        history = await dashboard_service.get_withdrawal_history(current_user["sub"])
        return {"history": history}
    except LookupError as e:
        raise HTTPException(status_code=404, detail=str(e))
