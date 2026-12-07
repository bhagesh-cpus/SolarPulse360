
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


# Common production line fields
class ProductionLineBase(BaseModel):

    line_name: str = Field(
        ...,
        min_length=2,
        max_length=100
    )

    location: str | None = Field(
        default=None,
        max_length=150
    )

    status: str = Field(
        default="Active",
        max_length=30
    )


# Create production line
class ProductionLineCreate(ProductionLineBase):
    pass


# Update production line
class ProductionLineUpdate(BaseModel):

    line_name: str | None = Field(
        default=None,
        min_length=2,
        max_length=100
    )

    location: str | None = Field(
        default=None,
        max_length=150
    )

    status: str | None = Field(
        default=None,
        max_length=30
    )


# Production line API response
class ProductionLineResponse(ProductionLineBase):

    id: int

    created_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)


