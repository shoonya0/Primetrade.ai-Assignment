"""Pydantic schemas for request/response validation"""

from app.schemas.user import (
    UserBase,
    UserCreate,
    UserResponse,
    LoginRequest,
    LoginResponse,
    TokenResponse,
)
from app.schemas.product import (
    ProductBase,
    ProductCreate,
    ProductUpdate,
    ProductResponse,
    ProductListResponse,
)
from app.schemas.response import (
    APIResponse,
    ErrorResponse,
    PaginationMeta,
)

__all__ = [
    # User schemas
    "UserBase",
    "UserCreate",
    "UserResponse",
    "LoginRequest",
    "LoginResponse",
    "TokenResponse",
    # Product schemas
    "ProductBase",
    "ProductCreate",
    "ProductUpdate",
    "ProductResponse",
    "ProductListResponse",
    # Response schemas
    "APIResponse",
    "ErrorResponse",
    "PaginationMeta",
]
