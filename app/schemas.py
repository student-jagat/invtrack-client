from decimal import Decimal
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field, EmailStr

# ===========================================================================
# PRODUCT SCHEMAS
# ===========================================================================
class ProductBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    sku: str = Field(..., min_length=1, max_length=100)
    price: Decimal = Field(..., ge=0.00)
    quantity: int = Field(..., ge=0)

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    sku: Optional[str] = Field(None, min_length=1, max_length=100)
    price: Optional[Decimal] = Field(None, ge=0.00)
    quantity: Optional[int] = Field(None, ge=0)

class ProductOut(ProductBase):
    id: int

    class Config:
        from_attributes = True  # Pydantic V2 compatibility
        orm_mode = True         # Pydantic V1 compatibility


# ===========================================================================
# CUSTOMER SCHEMAS
# ===========================================================================
class CustomerBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    email: EmailStr
    phone: Optional[str] = Field(None, max_length=50)

class CustomerCreate(CustomerBase):
    pass

class CustomerOut(CustomerBase):
    id: int

    class Config:
        from_attributes = True
        orm_mode = True


# ===========================================================================
# ORDER SCHEMAS
# ===========================================================================
class OrderBase(BaseModel):
    customer_id: int
    product_id: int
    quantity: int = Field(..., gt=0)

class OrderCreate(OrderBase):
    pass

class OrderOut(BaseModel):
    id: int
    customer_id: int
    product_id: int
    quantity: int
    total_amount: Decimal
    created_at: datetime
    
    # Detailed associations nested for full outputs
    customer: Optional[CustomerOut] = None
    product: Optional[ProductOut] = None

    class Config:
        from_attributes = True
        orm_mode = True
