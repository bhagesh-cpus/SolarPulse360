
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


# Common production batch fields
class ProductionBatchBase(BaseModel):

    batch_number: str = Field(
        ...,
        min_length=2,
        max_length=50
    )

    product_id: int = Field(
        ...,
        gt=0
    )

    production_line_id: int = Field(
        ...,
        gt=0
    )

    planned_quantity: int = Field(
        ...,
        gt=0
    )

    actual_quantity: int = Field(
        default=0,
        ge=0
    )

    status: str = Field(
        default="Planned",
        max_length=30
    )

    start_date: datetime | None = None

    end_date: datetime | None = None


# Schema for creating a production batch
class ProductionBatchCreate(ProductionBatchBase):
    pass


# Schema for updating a production batch
class ProductionBatchUpdate(BaseModel):

    batch_number: str | None = Field(
        default=None,
        min_length=2,
        max_length=50
    )

    product_id: int | None = Field(
        default=None,
        gt=0
    )

    production_line_id: int | None = Field(
        default=None,
        gt=0
    )

    planned_quantity: int | None = Field(
        default=None,
        gt=0
    )

    actual_quantity: int | None = Field(
        default=None,
        ge=0
    )

    status: str | None = Field(
        default=None,
        max_length=30
    )

    start_date: datetime | None = None

    end_date: datetime | None = None


# Schema for API responses
class ProductionBatchResponse(ProductionBatchBase):

    id: int

    created_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)
