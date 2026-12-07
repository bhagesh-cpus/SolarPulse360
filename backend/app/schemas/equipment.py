
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class EquipmentBase(BaseModel):
    equipment_code: str = Field(..., min_length=2, max_length=50)
    equipment_name: str = Field(..., min_length=2, max_length=150)
    equipment_type: str = Field(..., min_length=2, max_length=100)
    production_line_id: int | None = None
    location: str | None = Field(default=None, max_length=150)
    manufacturer: str | None = Field(default=None, max_length=150)
    status: str = Field(default="Operational", max_length=30)


class EquipmentCreate(EquipmentBase):
    pass


class EquipmentUpdate(BaseModel):
    equipment_code: str | None = Field(default=None, min_length=2, max_length=50)
    equipment_name: str | None = Field(default=None, min_length=2, max_length=150)
    equipment_type: str | None = Field(default=None, min_length=2, max_length=100)
    production_line_id: int | None = None
    location: str | None = Field(default=None, max_length=150)
    manufacturer: str | None = Field(default=None, max_length=150)
    status: str | None = Field(default=None, max_length=30)


class EquipmentResponse(EquipmentBase):
    id: int
    created_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)
