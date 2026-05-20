from fastapi import APIRouter, Request, HTTPException
from app.services import webhook_handler

router = APIRouter(prefix="/api/webhooks", tags=["webhooks"])


@router.post("/stream")
async def stream_webhook(request: Request):
    try:
        body = await request.json()
        await webhook_handler.handle_stream_webhook(body)
        return {"ok": True}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
