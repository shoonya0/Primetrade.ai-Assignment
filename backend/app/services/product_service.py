"""Product service for business logic"""

from typing import Optional, List, Tuple
from fastapi import HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.product import Product, ProductStatus
from app.repositories.product_repository import ProductRepository
from app.schemas.product import ProductCreate, ProductUpdate
from app.utils.cache import cache


class ProductService:
    """Service for product management"""
    
    def __init__(self, db: AsyncSession):
        self.db = db
        self.product_repo = ProductRepository(db)
    
    async def create(self, product_data: ProductCreate, created_by: int) -> Product:
        """
        Create a new product.
        
        Args:
            product_data: Product creation data
            created_by: ID of user creating the product
            
        Returns:
            Created Product object
            
        Raises:
            HTTPException: If SKU already exists or validation fails
        """
        # Check if SKU is already taken
        if product_data.sku:
            if await self.product_repo.is_sku_taken(product_data.sku):
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"SKU '{product_data.sku}' already exists"
                )
        
        # Validate price logic
        if product_data.compare_at_price and product_data.compare_at_price <= product_data.price:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Compare at price must be greater than regular price"
            )
        
        # Create product
        product_dict = product_data.model_dump()
        product = await self.product_repo.create(product_dict, created_by)
        
        await self.db.commit()
        await self.db.refresh(product)
        
        # Invalidate cache
        await cache.delete_pattern("products:*")
        
        return product
    
    async def get_by_id(self, product_id: int, use_cache: bool = True) -> Optional[Product]:
        """
        Get product by ID.
        
        Args:
            product_id: Product ID
            use_cache: Whether to use cache
            
        Returns:
            Product object or None
        """
        # Try cache first
        if use_cache:
            cache_key = f"product:{product_id}"
            cached_product = await cache.get(cache_key)
            if cached_product:
                # Note: This returns dict, not Product object
                # For simplicity, we'll skip cache for now and always query DB
                pass
        
        # Get from database
        product = await self.product_repo.get_by_id(product_id)
        
        # Cache the result
        if product and use_cache:
            cache_key = f"product:{product_id}"
            # Would need to serialize product to dict for caching
            # For now, skip caching individual products
            pass
        
        return product
    
    async def list(
        self,
        page: int = 1,
        limit: int = 20,
        status: Optional[str] = None,
        search: Optional[str] = None,
        use_cache: bool = True
    ) -> Tuple[List[Product], int]:
        """
        List products with pagination.
        
        Args:
            page: Page number
            limit: Items per page
            status: Filter by status
            search: Search query
            use_cache: Whether to use cache
            
        Returns:
            Tuple of (list of products, total count)
        """
        # Try cache first (only for simple queries without filters)
        if use_cache and not status and not search:
            cache_key = f"products:page:{page}:limit:{limit}"
            cached_data = await cache.get(cache_key)
            if cached_data:
                # For simplicity, skip cache and always query DB
                pass
        
        # Convert status string to enum
        status_enum = None
        if status:
            try:
                status_enum = ProductStatus(status)
            except ValueError:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Invalid status: {status}"
                )
        
        # Get from database
        products, total = await self.product_repo.list(page, limit, status_enum, search)
        
        # Cache the result (only for simple queries)
        if use_cache and not status and not search:
            cache_key = f"products:page:{page}:limit:{limit}"
            # Would need to serialize products for caching
            # For now, skip caching lists
            pass
        
        return products, total
    
    async def update(
        self,
        product_id: int,
        product_data: ProductUpdate,
        user_id: int
    ) -> Product:
        """
        Update a product.
        
        Args:
            product_id: Product ID to update
            product_data: Product update data
            user_id: ID of user updating the product
            
        Returns:
            Updated Product object
            
        Raises:
            HTTPException: If product not found or validation fails
        """
        # Get existing product
        product = await self.product_repo.get_by_id(product_id)
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Product not found"
            )
        
        # Check if SKU is being changed and if it's taken
        if product_data.sku and product_data.sku != product.sku:
            if await self.product_repo.is_sku_taken(product_data.sku, product_id):
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"SKU '{product_data.sku}' already exists"
                )
        
        # Validate price logic if prices are being updated
        update_dict = product_data.model_dump(exclude_unset=True)
        
        if "compare_at_price" in update_dict or "price" in update_dict:
            new_price = update_dict.get("price", product.price)
            new_compare_price = update_dict.get("compare_at_price", product.compare_at_price)
            
            if new_compare_price and new_compare_price <= new_price:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Compare at price must be greater than regular price"
                )
        
        # Update product
        updated_product = await self.product_repo.update(product, update_dict)
        
        await self.db.commit()
        await self.db.refresh(updated_product)
        
        # Invalidate cache
        await cache.delete(f"product:{product_id}")
        await cache.delete_pattern("products:*")
        
        return updated_product
    
    async def delete(self, product_id: int) -> bool:
        """
        Delete a product.
        
        Args:
            product_id: Product ID to delete
            
        Returns:
            True if deleted
            
        Raises:
            HTTPException: If product not found
        """
        # Check if product exists
        product = await self.product_repo.get_by_id(product_id)
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Product not found"
            )
        
        # Delete product
        await self.product_repo.delete(product_id)
        
        await self.db.commit()
        
        # Invalidate cache
        await cache.delete(f"product:{product_id}")
        await cache.delete_pattern("products:*")
        
        return True
