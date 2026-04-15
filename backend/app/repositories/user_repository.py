"""User repository for database operations"""

from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.models.user import User, UserRole


class UserRepository:
    """Repository for User model database operations"""
    
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def create(self, email: str, password_hash: str, role: UserRole = UserRole.USER) -> User:
        """
        Create a new user.
        
        Args:
            email: User email address
            password_hash: Hashed password
            role: User role (default: USER)
            
        Returns:
            Created User object
            
        Raises:
            IntegrityError: If email already exists
        """
        user = User(
            email=email,
            password_hash=password_hash,
            role=role
        )
        self.db.add(user)
        await self.db.flush()
        await self.db.refresh(user)
        return user
    
    async def get_by_id(self, user_id: int) -> Optional[User]:
        """
        Get user by ID.
        
        Args:
            user_id: User ID
            
        Returns:
            User object or None if not found
        """
        result = await self.db.execute(
            select(User).where(
                User.id == user_id,
                User.deleted_at.is_(None)
            )
        )
        return result.scalar_one_or_none()
    
    async def get_by_email(self, email: str) -> Optional[User]:
        """
        Get user by email address.
        
        Args:
            email: User email address
            
        Returns:
            User object or None if not found
        """
        result = await self.db.execute(
            select(User).where(
                User.email == email,
                User.deleted_at.is_(None)
            )
        )
        return result.scalar_one_or_none()
    
    async def update(self, user: User) -> User:
        """
        Update user.
        
        Args:
            user: User object with updated fields
            
        Returns:
            Updated User object
        """
        await self.db.flush()
        await self.db.refresh(user)
        return user
    
    async def delete(self, user_id: int) -> bool:
        """
        Soft delete user by setting deleted_at timestamp.
        
        Args:
            user_id: User ID to delete
            
        Returns:
            True if deleted, False if not found
        """
        user = await self.get_by_id(user_id)
        if user:
            from datetime import datetime
            user.deleted_at = datetime.utcnow()
            await self.db.flush()
            return True
        return False
    
    async def is_email_taken(self, email: str, exclude_user_id: Optional[int] = None) -> bool:
        """
        Check if email is already taken.
        
        Args:
            email: Email to check
            exclude_user_id: Optional user ID to exclude from check
            
        Returns:
            True if email is taken, False otherwise
        """
        query = select(User).where(
            User.email == email,
            User.deleted_at.is_(None)
        )
        
        if exclude_user_id:
            query = query.where(User.id != exclude_user_id)
        
        result = await self.db.execute(query)
        return result.scalar_one_or_none() is not None
