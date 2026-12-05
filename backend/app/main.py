
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="ProjectMatch AI API",
    description="Smart Project Portfolio and Job Description Matching Platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "message": "Welcome to ProjectMatch AI Backend!",
        "status": "Running"
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "ProjectMatch AI"
    }
