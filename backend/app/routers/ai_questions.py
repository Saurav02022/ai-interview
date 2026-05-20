from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.dependencies import ClerkUser
from app.services import ai_questions as ai_service

router = APIRouter(prefix="/api/ai", tags=["ai"])


class QuestionsPayload(BaseModel):
    category: str


@router.post("/questions")
async def generate_questions(payload: QuestionsPayload, current_user: ClerkUser):
    try:
        questions = await ai_service.generate_questions(payload.category)
        return {"questions": questions}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI generation failed: {e}")
