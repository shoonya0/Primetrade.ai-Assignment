"""Product Pydantic schemas for request/response validation"""

from datetime import datetime
from typing import Optional
from decimal import Decimal
from pydantic import BaseModel, Field, ConfigDict, field_serializer
from app.models.product import ProductStatus


class ProductBase(BaseModel):
    """Base product schema"""
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    sku: Optional[str] = Field(None, max_length=100)
    price: Decimal = Field(..., gt=0)
    compare_at_price: Optional[Decimal] = Field(None, gt=0)
    cost: Optional[Decimal] = Field(None, ge=0)
    stock: int = Field(..., ge=0)
    low_stock_threshold: int = Field(default=10, ge=0)
    status: str = Field(default="draft", pattern="^(draft|active|archived)$")
    is_featured: bool = False


class ProductCreate(ProductBase):
    """Schema for creating a new product"""
    pass


class ProductUpdate(BaseModel):
    """Schema for updating a product (all fields optional)"""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    sku: Optional[str] = Field(None, max_length=100)
    price: Optional[Decimal] = Field(None, gt=0)
    compare_at_price: Optional[Decimal] = Field(None, gt=0)
    cost: Optional[Decimal] = Field(None, ge=0)
    stock: Optional[int] = Field(None, ge=0)
    low_stock_threshold: Optional[int] = Field(None, ge=0)
    status: Optional[str] = Field(None, pattern="^(draft|active|archived)$")
    is_featured: Optional[bool] = None


class ProductResponse(ProductBase):
    """Schema for product response"""
    id: int
    created_by: int
    is_low_stock: bool
    is_out_of_stock: bool
    has_discount: bool
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)
    
    @field_serializer('status')
    def serialize_status(self, status: ProductStatus | str, _info) -> str:
        if isinstance(status, ProductStatus):
            return status.value
        return status


class ProductListResponse(BaseModel):
    """Schema for paginated product list response"""
    items: list[ProductResponse]
    total: int
    page: int
    limit: int
    pages: int
