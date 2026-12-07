
from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class InventoryBase(BaseModel):
    material_code: str = Field(..., min_length=2, max_length=50)
    material_name: str = Field(..., min_length=2, max_length=150)
    category: str = Field(..., min_length=2, max_length=100)
    available_quantity: float = Field(default=0, ge=0)
    unit: str = Field(default="Kg", max_length=30)
    reorder_level: float = Field(default=0, ge=0)
    storage_location: str | None = Field(default=None, max_length=150)


class InventoryCreate(InventoryBase):
    pass


class InventoryUpdate(BaseModel):
    material_code: str | None = Field(default=None, min_length=2, max_length=50)
    material_name: str | None = Field(default=None, min_length=2, max_length=150)
    category: str | None = Field(default=None, min_length=2, max_length=100)
    available_quantity: float | None = Field(default=None, ge=0)
    unit: str | None = Field(default=None, max_length=30)
    reorder_level: float | None = Field(default=None, ge=0)
    storage_location: str | None = Field(default=None, max_length=150)


class InventoryResponse(InventoryBase):
    id: int
    created_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)
