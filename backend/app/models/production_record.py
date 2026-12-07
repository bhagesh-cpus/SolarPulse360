
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.sql import func

from app.core.database import Base


class ProductionRecord(Base):
    __tablename__ = "production_records"

    id = Column(Integer, primary_key=True, index=True)

    batch_id = Column(
        Integer,
        ForeignKey("production_batches.id"),
        nullable=False
    )

    produced_quantity = Column(Integer, nullable=False, default=0)
    good_quantity = Column(Integer, nullable=False, default=0)
    rejected_quantity = Column(Integer, nullable=False, default=0)

    shift = Column(String(30), nullable=False, default="General")

    recorded_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    remarks = Column(String(500), nullable=True)
