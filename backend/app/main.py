
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from app.database.connection import (
    connect_to_mongodb,
    close_mongodb_connection,
    get_database
)

from app.routes.auth_routes import router as auth_router
from app.routes.project_routes import router as project_router
from app.routes.job_routes import router as job_router
from app.routes.notification_routes import router as notification_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_to_mongodb()

    app.state.database = get_database()

    # Create unique email index
    await app.state.database.users.create_index(
        "email",
        unique=True
    )

    yield

    await close_mongodb_connection()


app = FastAPI(
    title="ProjectMatch AI API",
    description="Smart Project Portfolio and Job Description Matching Platform",
    version="1.0.0",
    lifespan=lifespan
)


# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# Authentication routes
app.include_router(
    auth_router,
    prefix="/api/auth",
    tags=["Authentication"]
)


# Project management routes
app.include_router(
    project_router,
    prefix="/api/projects",
    tags=["Projects"]
)


# Job Analyzer routes
app.include_router(
    job_router,
    prefix="/api/jobs",
    tags=["Job Analyzer"]
)


# Notification routes
app.include_router(
    notification_router,
    prefix="/api/notifications",
    tags=["Notifications"]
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
