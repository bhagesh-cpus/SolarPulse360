
from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class QualityInspectionCreate(BaseModel):
    batch_id: int = Field(..., gt=0)
    inspector_name: str = Field(..., min_length=1, max_length=100)
    inspected_quantity: int = Field(..., gt=0)
    passed_quantity: int = Field(..., ge=0)
    rejected_quantity: int = Field(..., ge=0)
    inspection_status: str = Field(..., min_length=1, max_length=30)
    remarks: str | None = Field(default=None, max_length=500)


class QualityInspectionUpdate(BaseModel):
    batch_id: int | None = Field(default=None, gt=0)
    inspector_name: str | None = Field(default=None, min_length=1, max_length=100)
    inspected_quantity: int | None = Field(default=None, gt=0)
    passed_quantity: int | None = Field(default=None, ge=0)
    rejected_quantity: int | None = Field(default=None, ge=0)
    inspection_status: str | None = Field(default=None, min_length=1, max_length=30)
    remarks: str | None = Field(default=None, max_length=500)


class QualityInspectionResponse(BaseModel):
    id: int
    batch_id: int
    inspector_name: str
    inspected_quantity: int
    passed_quantity: int
    rejected_quantity: int
    inspection_status: str
    remarks: str | None = None
    inspected_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)
