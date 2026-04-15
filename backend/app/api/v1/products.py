"""Product endpoints"""

from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.schemas.product import ProductCreate, ProductUpdate, ProductResponse, ProductListResponse
from app.schemas.response import APIResponse, PaginationMeta
from app.services.product_service import ProductService
from app.api.dependencies import get_current_user, require_admin
from app.models.user import User
import math

router = APIRouter(prefix="/products", tags=["Products"])


@router.get(
    "",
    response_model=ProductListResponse,
    summary="List products",
    description="Get a paginated list of products"
)
async def list_products(
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(20, ge=1, le=100, description="Items per page"),
    status: Optional[str] = Query(None, description="Filter by status (draft, active, archived)"),
    search: Optional[str] = Query(None, description="Search in name, description, or SKU"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get list of products with pagination.
    
    - **page**: Page number (default: 1)
    - **limit**: Items per page (default: 20, max: 100)
    - **status**: Filter by status (optional)
    - **search**: Search query (optional)
    
    Requires authentication.
    """
    product_service = ProductService(db)
    
    products, total = await product_service.list(page, limit, status, search)
    
    # Calculate total pages
    pages = math.ceil(total / limit) if total > 0 else 0
    
    return ProductListResponse(
        items=[ProductResponse.model_validate(p) for p in products],
        total=total,
        page=page,
        limit=limit,
        pages=pages
    )


@router.get(
    "/{product_id}",
    response_model=ProductResponse,
    summary="Get product by ID",
    description="Get detailed information about a specific product"
)
async def get_product(
    product_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get product by ID.
    
    - **product_id**: Product ID
    
    Requires authentication.
    """
    product_service = ProductService(db)
    
    product = await product_service.get_by_id(product_id)
    
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    return ProductResponse.model_validate(product)


@router.post(
    "",
    response_model=ProductResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create product",
    description="Create a new product (admin only)"
)
async def create_product(
    product_data: ProductCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """
    Create a new product.
    
    Requires admin role.
    
    - **name**: Product name (required)
    - **description**: Product description (optional)
    - **sku**: Stock keeping unit (optional, must be unique)
    - **price**: Product price (required, must be > 0)
    - **stock**: Available stock (required, must be >= 0)
    - **status**: Product status (draft, active, archived)
    """
    product_service = ProductService(db)
    
    product = await product_service.create(product_data, current_user.id)
    
    return ProductResponse.model_validate(product)


@router.put(
    "/{product_id}",
    response_model=ProductResponse,
    summary="Update product",
    description="Update an existing product (admin only)"
)
async def update_product(
    product_id: int,
    product_data: ProductUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """
    Update a product.
    
    Requires admin role.
    
    All fields are optional. Only provided fields will be updated.
    """
    product_service = ProductService(db)
    
    product = await product_service.update(product_id, product_data, current_user.id)
    
    return ProductResponse.model_validate(product)


@router.delete(
    "/{product_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete product",
    description="Delete a product (admin only)"
)
async def delete_product(
    product_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    """
    Delete a product.
    
    Requires admin role.
    
    - **product_id**: Product ID to delete
    """
    product_service = ProductService(db)
    
    await product_service.delete(product_id)
    
    return None
