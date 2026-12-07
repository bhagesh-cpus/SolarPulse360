
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class MaintenanceRecordBase(BaseModel):
    equipment_id: int
    maintenance_type: str = Field(..., min_length=2, max_length=50)
    description: str = Field(..., min_length=2, max_length=500)
    assigned_to: str | None = Field(default=None, max_length=100)
    priority: str = Field(default="Medium", max_length=30)
    status: str = Field(default="Scheduled", max_length=30)
    scheduled_date: datetime | None = None
    completed_date: datetime | None = None


class MaintenanceRecordCreate(MaintenanceRecordBase):
    pass


class MaintenanceRecordUpdate(BaseModel):
    equipment_id: int | None = None
    maintenance_type: str | None = Field(default=None, min_length=2, max_length=50)
    description: str | None = Field(default=None, min_length=2, max_length=500)
    assigned_to: str | None = Field(default=None, max_length=100)
    priority: str | None = Field(default=None, max_length=30)
    status: str | None = Field(default=None, max_length=30)
    scheduled_date: datetime | None = None
    completed_date: datetime | None = None


class MaintenanceRecordResponse(MaintenanceRecordBase):
    id: int
    created_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)
