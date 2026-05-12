from fastapi import FastAPI

# Create FastAPI app instance
app = FastAPI(
    title="Simple Backend API",
    description="Basic FastAPI backend setup",
    version="1.0.0"
)


@app.get("/")
def root():
    return {
        "message": "Backend is running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "message": "API is healthy"
    }