"""Authentication service for business logic"""

from typing import Optional, Tuple
from datetime import timedelta
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    validate_password_strength,
)
from app.core.config import settings
from app.models.user import User, UserRole
from app.repositories.user_repository import UserRepository
from app.schemas.user import UserCreate, LoginRequest


class AuthService:
    """Service for authentication and user management"""
    
    def __init__(self, db: AsyncSession):
        self.db = db
        self.user_repo = UserRepository(db)
    
    async def register(self, user_data: UserCreate) -> Tuple[User, str]:
        """
        Register a new user.
        
        Args:
            user_data: User registration data
            
        Returns:
            Tuple of (User object, JWT token)
            
        Raises:
            HTTPException: If email already exists or validation fails
        """
        # Validate password strength
        validate_password_strength(user_data.password)
        
        # Check if email is already taken
        if await self.user_repo.is_email_taken(user_data.email):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email already registered"
            )
        
        # Hash password
        password_hash = hash_password(user_data.password)
        
        # Create user
        user = await self.user_repo.create(
            email=user_data.email,
            password_hash=password_hash,
            role=UserRole.USER
        )
        
        # Generate JWT token
        token = self._create_token_for_user(user)
        
        await self.db.commit()
        
        return user, token
    
    async def login(self, login_data: LoginRequest) -> Tuple[User, str]:
        """
        Authenticate user and return JWT token.
        
        Args:
            login_data: Login credentials
            
        Returns:
            Tuple of (User object, JWT token)
            
        Raises:
            HTTPException: If credentials are invalid
        """
        # Get user by email
        user = await self.user_repo.get_by_email(login_data.email)
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password"
            )
        
        # Verify password
        if not verify_password(login_data.password, user.password_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password"
            )
        
        # Check if user is active
        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Account is disabled"
            )
        
        # Generate JWT token
        token = self._create_token_for_user(user)
        
        return user, token
    
    async def get_user_by_id(self, user_id: int) -> Optional[User]:
        """
        Get user by ID.
        
        Args:
            user_id: User ID
            
        Returns:
            User object or None
        """
        return await self.user_repo.get_by_id(user_id)
    
    async def get_user_by_email(self, email: str) -> Optional[User]:
        """
        Get user by email.
        
        Args:
            email: User email
            
        Returns:
            User object or None
        """
        return await self.user_repo.get_by_email(email)
    
    def _create_token_for_user(self, user: User) -> str:
        """
        Create JWT token for user.
        
        Args:
            user: User object
            
        Returns:
            JWT token string
        """
        token_data = {
            "sub": str(user.id),
            "email": user.email,
            "role": user.role.value,
        }
        
        return create_access_token(token_data)
    
    @staticmethod
    def get_token_expiration_seconds() -> int:
        """Get token expiration time in seconds"""
        return settings.JWT_EXPIRATION_MINUTES * 60
