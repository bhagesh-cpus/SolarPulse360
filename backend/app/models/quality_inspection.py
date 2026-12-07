
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.sql import func

from app.core.database import Base


class QualityInspection(Base):
    __tablename__ = "quality_inspections"

    id = Column(Integer, primary_key=True, index=True)

    batch_id = Column(
        Integer,
        ForeignKey("production_batches.id"),
        nullable=False
    )

    inspector_name = Column(String(100), nullable=False)
    inspected_quantity = Column(Integer, nullable=False)
    passed_quantity = Column(Integer, nullable=False)
    rejected_quantity = Column(Integer, nullable=False)
    inspection_status = Column(String(30), nullable=False)
    remarks = Column(String(500), nullable=True)

    inspected_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
