
from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class DefectRecordCreate(BaseModel):
    batch_id: int = Field(..., gt=0)
    defect_type: str = Field(..., min_length=1, max_length=150)
    defect_quantity: int = Field(..., gt=0)
    severity: str = Field(..., min_length=1, max_length=30)
    root_cause: str | None = Field(default=None, max_length=500)
    corrective_action: str | None = Field(default=None, max_length=500)
    status: str = Field(..., min_length=1, max_length=30)
    image_url: str | None = Field(default=None, max_length=1000)


class DefectRecordUpdate(BaseModel):
    batch_id: int | None = Field(default=None, gt=0)
    defect_type: str | None = Field(default=None, min_length=1, max_length=150)
    defect_quantity: int | None = Field(default=None, gt=0)
    severity: str | None = Field(default=None, min_length=1, max_length=30)
    root_cause: str | None = Field(default=None, max_length=500)
    corrective_action: str | None = Field(default=None, max_length=500)
    status: str | None = Field(default=None, min_length=1, max_length=30)
    image_url: str | None = Field(default=None, max_length=1000)


class DefectRecordResponse(BaseModel):
    id: int
    batch_id: int
    defect_type: str
    defect_quantity: int
    severity: str
    root_cause: str | None = None
    corrective_action: str | None = None
    status: str
    image_url: str | None = None
    reported_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)


