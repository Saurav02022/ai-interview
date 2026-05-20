from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.dependencies import ClerkUser
from app.services import payout as payout_service

router = APIRouter(prefix="/api/payouts", tags=["payout"])


class ApprovePayload(BaseModel):
    adminPassword: str


@router.get("/{payout_id}")
async def get_payout(payout_id: str, current_user: ClerkUser):
    try:
        return {"payout": await payout_service.get_payout(payout_id)}
    except LookupError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.post("/{payout_id}/approve")
async def approve_payout(
    payout_id: str, payload: ApprovePayload, current_user: ClerkUser
):
    try:
        return await payout_service.approve_payout(payout_id, payload.adminPassword)
    except PermissionError as e:
        raise HTTPException(status_code=403, detail=str(e))
    except (ValueError, LookupError) as e:
        raise HTTPException(status_code=400, detail=str(e))
