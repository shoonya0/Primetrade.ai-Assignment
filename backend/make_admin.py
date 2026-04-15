"""CLI script to promote a user to admin role"""

import asyncio
import sys
from sqlalchemy import select

from app.core.database import AsyncSessionLocal
from app.models.user import User, UserRole


async def make_admin(email: str):
    """
    Promote a user to admin role by email.

    Args:
        email: User's email address
    """
    async with AsyncSessionLocal() as session:
        result = await session.execute(
            select(User).where(User.email == email)
        )
        user = result.scalar_one_or_none()

        if not user:
            print(f"Error: User with email '{email}' not found.")
            return False

        if user.role == UserRole.ADMIN:
            print(f"User '{email}' is already an admin.")
            return True

        user.role = UserRole.ADMIN
        await session.commit()

        print(f"Success: User '{email}' has been promoted to admin.")
        return True


async def main():
    """Main entry point"""
    if len(sys.argv) < 2:
        print("Usage: python make_admin.py <email>")
        print("Example: python make_admin.py user@example.com")
        sys.exit(1)

    email = sys.argv[1]
    success = await make_admin(email)
    sys.exit(0 if success else 1)


if __name__ == "__main__":
    asyncio.run(main())
