
from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class ProductBase(BaseModel):
    product_code: str = Field(..., min_length=2, max_length=50)
    product_name: str = Field(..., min_length=2, max_length=150)
    product_type: str = Field(..., min_length=2, max_length=100)
    power_rating: float = Field(..., gt=0)
    unit: str = Field(default="W", max_length=20)
    status: str = Field(default="Active", max_length=30)


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    product_code: str | None = Field(default=None, min_length=2, max_length=50)
    product_name: str | None = Field(default=None, min_length=2, max_length=150)
    product_type: str | None = Field(default=None, min_length=2, max_length=100)
    power_rating: float | None = Field(default=None, gt=0)
    unit: str | None = Field(default=None, max_length=20)
    status: str | None = Field(default=None, max_length=30)


class ProductResponse(ProductBase):
    id: int
    created_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)


