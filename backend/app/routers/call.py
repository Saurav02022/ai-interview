from fastapi import APIRouter, HTTPException
from app.dependencies import ClerkUser
from app.services import call as call_service

router = APIRouter(prefix="/api/calls", tags=["call"])


@router.get("/{call_id}")
async def get_call_data(call_id: str, current_user: ClerkUser):
    try:
        return await call_service.get_call_data(current_user["sub"], call_id)
    except LookupError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except PermissionError as e:
        raise HTTPException(status_code=403, detail=str(e))
