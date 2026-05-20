from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import connect_db, disconnect_db
from app.routers import (
    user,
    onboarding,
    explore,
    booking,
    appointments,
    dashboard,
    call,
    ai_questions,
    payout,
    webhooks,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    yield
    await disconnect_db()


app = FastAPI(
    title="AI Interview API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

for router in [
    user.router,
    onboarding.router,
    explore.router,
    booking.router,
    appointments.router,
    dashboard.router,
    call.router,
    ai_questions.router,
    payout.router,
    webhooks.router,
]:
    app.include_router(router)


@app.get("/health")
async def health():
    return {"status": "ok"}
