
from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.sql import func

from app.core.database import Base


class Equipment(Base):
    __tablename__ = "equipment"

    id = Column(Integer, primary_key=True, index=True)

    equipment_code = Column(
        String(50),
        nullable=False,
        unique=True,
        index=True
    )

    equipment_name = Column(String(150), nullable=False)

    equipment_type = Column(String(100), nullable=False)

    production_line_id = Column(
        Integer,
        nullable=True
    )

    location = Column(String(150), nullable=True)

    manufacturer = Column(String(150), nullable=True)

    status = Column(
        String(30),
        nullable=False,
        default="Operational"
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
