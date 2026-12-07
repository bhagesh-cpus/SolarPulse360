
from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class ProductionRecordCreate(BaseModel):
    batch_id: int = Field(..., gt=0)
    produced_quantity: int = Field(..., gt=0)
    good_quantity: int = Field(..., ge=0)
    rejected_quantity: int = Field(..., ge=0)
    shift: str = Field(..., min_length=1, max_length=30)
    recorded_at: datetime | None = None
    remarks: str | None = Field(default=None, max_length=500)


class ProductionRecordUpdate(BaseModel):
    batch_id: int | None = Field(default=None, gt=0)
    produced_quantity: int | None = Field(default=None, gt=0)
    good_quantity: int | None = Field(default=None, ge=0)
    rejected_quantity: int | None = Field(default=None, ge=0)
    shift: str | None = Field(default=None, min_length=1, max_length=30)
    recorded_at: datetime | None = None
    remarks: str | None = Field(default=None, max_length=500)


class ProductionRecordResponse(BaseModel):
    id: int
    batch_id: int
    produced_quantity: int
    good_quantity: int
    rejected_quantity: int
    shift: str
    recorded_at: datetime | None = None
    remarks: str | None = None

    model_config = ConfigDict(from_attributes=True)

