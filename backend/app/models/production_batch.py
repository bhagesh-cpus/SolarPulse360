
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.sql import func

from app.core.database import Base


class ProductionBatch(Base):
    __tablename__ = "production_batches"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    batch_number = Column(
        String(50),
        nullable=False,
        unique=True,
        index=True
    )

    product_id = Column(
        Integer,
        ForeignKey("products.id"),
        nullable=False
    )

    production_line_id = Column(
        Integer,
        ForeignKey("production_lines.id"),
        nullable=False
    )

    planned_quantity = Column(
        Integer,
        nullable=False
    )

    # Python attribute actual_quantity maps to PostgreSQL produced_quantity
    actual_quantity = Column(
        "produced_quantity",
        Integer,
        nullable=False,
        default=0
    )

    status = Column(
        String(30),
        nullable=False,
        default="Planned"
    )

    # Python attribute start_date maps to PostgreSQL start_time
    start_date = Column(
        "start_time",
        DateTime(timezone=True),
        nullable=True
    )

    # Python attribute end_date maps to PostgreSQL end_time
    end_date = Column(
        "end_time",
        DateTime(timezone=True),
        nullable=True
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
