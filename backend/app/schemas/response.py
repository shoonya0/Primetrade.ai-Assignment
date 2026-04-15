"""Standard API response schemas"""

from typing import Any, Optional, List, Dict
from datetime import datetime
from pydantic import BaseModel, Field


class PaginationMeta(BaseModel):
    """Pagination metadata"""
    page: int = Field(..., ge=1)
    limit: int = Field(..., ge=1, le=100)
    total: int = Field(..., ge=0)
    pages: int = Field(..., ge=0)


class APIResponse(BaseModel):
    """Standard successful API response"""
    data: Any
    meta: Dict[str, Any] = Field(default_factory=dict)
    pagination: Optional[PaginationMeta] = None
    
    @classmethod
    def create(
        cls,
        data: Any,
        trace_id: Optional[str] = None,
        pagination: Optional[PaginationMeta] = None
    ):
        """Create a standard API response"""
        meta = {
            "timestamp": datetime.utcnow().isoformat() + "Z"
        }
        if trace_id:
            meta["trace_id"] = trace_id
        
        return cls(data=data, meta=meta, pagination=pagination)


class ErrorDetail(BaseModel):
    """Error detail for field-specific errors"""
    field: str
    message: str


class ErrorResponse(BaseModel):
    """Standard error response"""
    error: Dict[str, Any]
    
    @classmethod
    def create(
        cls,
        code: str,
        message: str,
        details: Optional[List[ErrorDetail]] = None,
        trace_id: Optional[str] = None
    ):
        """Create a standard error response"""
        error = {
            "code": code,
            "message": message
        }
        
        if details:
            error["details"] = [d.dict() for d in details]
        
        if trace_id:
            error["trace_id"] = trace_id
        
        return cls(error=error)
