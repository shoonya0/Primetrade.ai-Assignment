"""Authentication endpoints"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.schemas.user import UserCreate, UserResponse, LoginRequest, LoginResponse
from app.schemas.response import APIResponse
from app.services.auth_service import AuthService
from app.api.dependencies import get_current_user
from app.models.user import User

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post(
    "/register",
    response_model=LoginResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user",
    description="Create a new user account and return JWT token"
)
async def register(
    user_data: UserCreate,
    db: AsyncSession = Depends(get_db)
):
    """
    Register a new user.
    
    - **email**: Valid email address (required)
    - **password**: Password (min 8 characters, must contain uppercase, lowercase, and digit)
    
    Returns user data and JWT access token.
    """
    auth_service = AuthService(db)
    
    user, token = await auth_service.register(user_data)
    
    return LoginResponse(
        user=UserResponse.model_validate(user),
        access_token=token,
        token_type="bearer",
        expires_in=AuthService.get_token_expiration_seconds()
    )


@router.post(
    "/login",
    response_model=LoginResponse,
    summary="Login",
    description="Authenticate user and return JWT token"
)
async def login(
    login_data: LoginRequest,
    db: AsyncSession = Depends(get_db)
):
    """
    Login with email and password.
    
    - **email**: User's email address
    - **password**: User's password
    
    Returns user data and JWT access token.
    """
    auth_service = AuthService(db)
    
    user, token = await auth_service.login(login_data)
    
    return LoginResponse(
        user=UserResponse.model_validate(user),
        access_token=token,
        token_type="bearer",
        expires_in=AuthService.get_token_expiration_seconds()
    )


@router.get(
    "/me",
    response_model=UserResponse,
    summary="Get current user",
    description="Get information about the currently authenticated user"
)
async def get_current_user_info(
    current_user: User = Depends(get_current_user)
):
    """
    Get current user information.
    
    Requires valid JWT token in Authorization header.
    """
    return UserResponse.model_validate(current_user)
