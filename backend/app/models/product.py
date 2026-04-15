"""Product database model"""

import enum
from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DECIMAL, DateTime, Enum, Boolean, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.core.database import Base


class ProductStatus(str, enum.Enum):
    """Product status enumeration"""
    DRAFT = "draft"
    ACTIVE = "active"
    ARCHIVED = "archived"
    
    def __str__(self) -> str:
        return self.value


class Product(Base):
    """Product model for e-commerce catalog"""
    
    __tablename__ = "products"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=True)
    sku = Column(String(100), unique=True, nullable=True, index=True)
    
    # Pricing
    price = Column(DECIMAL(10, 2), nullable=False, default=0.00)
    compare_at_price = Column(DECIMAL(10, 2), nullable=True)
    cost = Column(DECIMAL(10, 2), nullable=True)
    
    # Inventory
    stock = Column(Integer, nullable=False, default=0)
    low_stock_threshold = Column(Integer, nullable=False, default=10)
    
    # Status
    status = Column(Enum(ProductStatus), default=ProductStatus.DRAFT, nullable=False, index=True)
    is_featured = Column(Boolean, default=False, nullable=False)
    
    # Relationships
    created_by = Column(Integer, ForeignKey("users.id", ondelete="RESTRICT"), nullable=False, index=True)
    creator = relationship("User", back_populates="products", foreign_keys=[created_by])
    
    # Timestamps
    created_at = Column(DateTime, server_default=func.now(), nullable=False)
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
    deleted_at = Column(DateTime, nullable=True)
    
    def __repr__(self) -> str:
        return f"<Product(id={self.id}, name='{self.name}', price={self.price}, stock={self.stock})>"
    
    @property
    def is_low_stock(self) -> bool:
        """Check if product is low on stock"""
        return self.stock <= self.low_stock_threshold
    
    @property
    def is_out_of_stock(self) -> bool:
        """Check if product is out of stock"""
        return self.stock <= 0
    
    @property
    def has_discount(self) -> bool:
        """Check if product has a discount"""
        return self.compare_at_price is not None and self.compare_at_price > self.price
