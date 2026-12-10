
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.sql import func

from app.core.database import Base


class DefectRecord(Base):
    __tablename__ = "defect_records"

    id = Column(Integer, primary_key=True, index=True)

    batch_id = Column(
        Integer,
        ForeignKey("production_batches.id"),
        nullable=False
    )

    defect_type = Column(String(150), nullable=False)
    defect_quantity = Column(Integer, nullable=False)
    severity = Column(String(30), nullable=False)

    root_cause = Column(String(500), nullable=True)
    corrective_action = Column(String(500), nullable=True)

    status = Column(String(30), nullable=False)

    # ImageKit image URL
    image_url = Column(String(1000), nullable=True)

    reported_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )



