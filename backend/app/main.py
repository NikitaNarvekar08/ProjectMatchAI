
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from app.database.connection import (
    connect_to_mongodb,
    close_mongodb_connection,
    get_database
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Connect to MongoDB when the application starts
    await connect_to_mongodb()

    app.state.database = get_database()

    yield

    # Close MongoDB when the application stops
    await close_mongodb_connection()


app = FastAPI(
    title="ProjectMatch AI API",
    description="Smart Project Portfolio and Job Description Matching Platform",
    version="1.0.0",
    lifespan=lifespan
)


# Frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.get("/")
async def home():
    return {
        "message": "ProjectMatch AI Backend is running!"
    }


@app.get("/api/health")
async def health_check(request: Request):
    try:
        await request.app.state.database.command("ping")

        return {
            "status": "healthy",
            "database": "connected",
            "database_name": "projectmatch_ai"
        }

    except Exception:
        return {
            "status": "unhealthy",
            "database": "disconnected"
        }
