
from sqlalchemy import Column, Integer, Float, String, DateTime, ForeignKey
from sqlalchemy.sql import func

from app.core.database import Base


class EnergyRecord(Base):
    __tablename__ = "energy_records"

    id = Column(Integer, primary_key=True, index=True)

    production_line_id = Column(
        Integer,
        ForeignKey("production_lines.id"),
        nullable=False
    )

    energy_consumption = Column(
        Float,
        nullable=False
    )

    unit = Column(
        String(20),
        nullable=False,
        default="kWh"
    )

    recording_period = Column(
        String(50),
        nullable=False,
        default="Hourly"
    )

    recorded_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    remarks = Column(String(500), nullable=True)
