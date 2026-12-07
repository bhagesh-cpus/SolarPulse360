
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.sql import func


from app.core.database import Base


class MaintenanceRecord(Base):
    __tablename__ = "maintenance_records"

    id = Column(Integer, primary_key=True, index=True)

    equipment_id = Column(
        Integer,
        ForeignKey("equipment.id"),
        nullable=False
    )

    maintenance_type = Column(
        String(50),
        nullable=False
    )

    description = Column(String(500), nullable=False)

    assigned_to = Column(String(100), nullable=True)

    priority = Column(
        String(30),
        nullable=False,
        default="Medium"
    )

    status = Column(
        String(30),
        nullable=False,
        default="Scheduled"
    )

    scheduled_date = Column(DateTime(timezone=True), nullable=True)

    completed_date = Column(DateTime(timezone=True), nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
