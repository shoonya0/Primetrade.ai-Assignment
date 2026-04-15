"""Product repository for database operations"""

from typing import Optional, List, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_
from sqlalchemy.orm import joinedload

from app.models.product import Product, ProductStatus


class ProductRepository:
    """Repository for Product model database operations"""
    
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def create(self, product_data: dict, created_by: int) -> Product:
        """
        Create a new product.
        
        Args:
            product_data: Product data dictionary
            created_by: ID of user creating the product
            
        Returns:
            Created Product object
        """
        product = Product(**product_data, created_by=created_by)
        self.db.add(product)
        await self.db.flush()
        await self.db.refresh(product, ["creator"])
        return product
    
    async def get_by_id(self, product_id: int) -> Optional[Product]:
        """
        Get product by ID.
        
        Args:
            product_id: Product ID
            
        Returns:
            Product object or None if not found
        """
        result = await self.db.execute(
            select(Product)
            .options(joinedload(Product.creator))
            .where(
                Product.id == product_id,
                Product.deleted_at.is_(None)
            )
        )
        return result.scalar_one_or_none()
    
    async def get_by_sku(self, sku: str) -> Optional[Product]:
        """
        Get product by SKU.
        
        Args:
            sku: Product SKU
            
        Returns:
            Product object or None if not found
        """
        result = await self.db.execute(
            select(Product).where(
                Product.sku == sku,
                Product.deleted_at.is_(None)
            )
        )
        return result.scalar_one_or_none()
    
    async def list(
        self,
        page: int = 1,
        limit: int = 20,
        status: Optional[ProductStatus] = None,
        search: Optional[str] = None
    ) -> Tuple[List[Product], int]:
        """
        List products with pagination and filters.
        
        Args:
            page: Page number (1-indexed)
            limit: Items per page
            status: Filter by status
            search: Search in name and description
            
        Returns:
            Tuple of (list of products, total count)
        """
        # Base query
        query = select(Product).where(Product.deleted_at.is_(None))
        
        # Apply filters
        if status:
            query = query.where(Product.status == status)
        
        if search:
            search_pattern = f"%{search}%"
            query = query.where(
                or_(
                    Product.name.ilike(search_pattern),
                    Product.description.ilike(search_pattern),
                    Product.sku.ilike(search_pattern)
                )
            )
        
        # Get total count
        count_query = select(func.count()).select_from(query.subquery())
        total_result = await self.db.execute(count_query)
        total = total_result.scalar()
        
        # Apply pagination
        query = query.order_by(Product.created_at.desc())
        query = query.offset((page - 1) * limit).limit(limit)
        query = query.options(joinedload(Product.creator))
        
        # Execute query
        result = await self.db.execute(query)
        products = result.scalars().all()
        
        return list(products), total
    
    async def update(self, product: Product, update_data: dict) -> Product:
        """
        Update product.
        
        Args:
            product: Product object to update
            update_data: Dictionary of fields to update
            
        Returns:
            Updated Product object
        """
        for key, value in update_data.items():
            if hasattr(product, key) and value is not None:
                setattr(product, key, value)
        
        await self.db.flush()
        await self.db.refresh(product, ["creator"])
        return product
    
    async def delete(self, product_id: int) -> bool:
        """
        Soft delete product by setting deleted_at timestamp.
        
        Args:
            product_id: Product ID to delete
            
        Returns:
            True if deleted, False if not found
        """
        product = await self.get_by_id(product_id)
        if product:
            from datetime import datetime
            product.deleted_at = datetime.utcnow()
            await self.db.flush()
            return True
        return False
    
    async def is_sku_taken(self, sku: str, exclude_product_id: Optional[int] = None) -> bool:
        """
        Check if SKU is already taken.
        
        Args:
            sku: SKU to check
            exclude_product_id: Optional product ID to exclude from check
            
        Returns:
            True if SKU is taken, False otherwise
        """
        if not sku:
            return False
        
        query = select(Product).where(
            Product.sku == sku,
            Product.deleted_at.is_(None)
        )
        
        if exclude_product_id:
            query = query.where(Product.id != exclude_product_id)
        
        result = await self.db.execute(query)
        return result.scalar_one_or_none() is not None
