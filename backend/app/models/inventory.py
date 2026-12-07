
from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.sql import func

from app.core.database import Base


class Inventory(Base):
    __tablename__ = "inventory"

    id = Column(Integer, primary_key=True, index=True)

    material_code = Column(
        String(50),
        nullable=False,
        unique=True,
        index=True
    )

    material_name = Column(
        String(150),
        nullable=False
    )

    category = Column(
        String(100),
        nullable=False
    )

    available_quantity = Column(
        Float,
        nullable=False,
        default=0
    )

    unit = Column(
        String(30),
        nullable=False,
        default="Kg"
    )

    reorder_level = Column(
        Float,
        nullable=False,
        default=0
    )

    storage_location = Column(
        String(150),
        nullable=True
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


