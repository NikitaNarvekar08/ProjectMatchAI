
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.database.connection import (
    DATABASE_NAME,
    connect_to_mongodb,
    close_mongodb_connection,
    get_database,
)

from app.routes.auth_routes import router as auth_router
from app.routes.project_routes import router as project_router
from app.routes.job_routes import router as job_router
from app.routes.notification_routes import router as notification_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Connect to MongoDB
    await connect_to_mongodb()

    app.state.database = get_database()

    # MongoDB Database Index Optimization
    await app.state.database.projects.create_index(
        [
            ("owner_email", 1),
            ("created_at", -1),
        ],
        name="projects_owner_created_idx",
    )

    await app.state.database.job_analyses.create_index(
        [
            ("owner_email", 1),
            ("created_at", -1),
        ],
        name="job_analyses_owner_created_idx",
    )

    await app.state.database.notifications.create_index(
        [
            ("owner_email", 1),
            ("created_at", -1),
        ],
        name="notifications_owner_created_idx",
    )

    await app.state.database.notifications.create_index(
        [
            ("owner_email", 1),
            ("is_read", 1),
        ],
        name="notifications_owner_read_idx",
    )

    print("MongoDB indexes created successfully!")

    yield

    # Close MongoDB connection
    await close_mongodb_connection()


app = FastAPI(
    title="ProjectMatch AI API",
    description="Smart Project Portfolio and Job Description Matching Platform",
    version="1.0.0",
    lifespan=lifespan,
)


# CORS Configuration
# Production frontend URLs can be comma-separated in FRONTEND_URL.
frontend_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv("FRONTEND_URL", "").split(",")
    if origin.strip()
]

# Preserve local development access.
frontend_origins.extend(
    [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]
)

# Remove duplicates while preserving order.
frontend_origins = list(dict.fromkeys(frontend_origins))

app.add_middleware(
    CORSMiddleware,
    allow_origins=frontend_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# API Routes
app.include_router(
    auth_router,
    prefix="/api/auth",
    tags=["Authentication"],
)

app.include_router(
    project_router,
    prefix="/api/projects",
    tags=["Projects"],
)

app.include_router(
    job_router,
    prefix="/api/jobs",
    tags=["Job Analyzer"],
)

app.include_router(
    notification_router,
    prefix="/api/notifications",
    tags=["Notifications"],
)


# Home Endpoint
@app.get("/")
async def home():
    return {
        "message": "ProjectMatch AI Backend is running!",
    }


# Health Check Endpoint
@app.get("/api/health")
async def health_check(request: Request):
    try:
        await request.app.state.database.command("ping")

        return {
            "status": "healthy",
            "database": "connected",
            "database_name": DATABASE_NAME,
        }

    except Exception:
        return JSONResponse(
            status_code=503,
            content={
                "status": "unhealthy",
                "database": "disconnected",
            },
        )
