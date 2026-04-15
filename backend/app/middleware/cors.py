"""CORS middleware configuration"""

from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings


def add_cors_middleware(app):
    """Add CORS middleware to FastAPI app"""
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
        expose_headers=["*"],
    )
