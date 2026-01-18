"""FastAPI application entry point."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers import meetings
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(
    title="AI Meeting Dashboard API",
    description="API for AI-powered meeting summarization",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "http://localhost:5174", "http://127.0.0.1:3000"],  # React dev servers
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(meetings.router, prefix="/api", tags=["meetings"])


@app.get("/")
async def root():
    """Root endpoint."""
    return {"message": "AI Meeting Dashboard API"}


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "database_url_configured": bool(os.getenv("DATABASE_URL")),
        "gemini_key_configured": bool(os.getenv("GEMINI_API_KEY"))
    }