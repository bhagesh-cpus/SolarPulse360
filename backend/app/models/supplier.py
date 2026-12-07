
from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.sql import func

from app.core.database import Base


class Supplier(Base):
    __tablename__ = "suppliers"

    id = Column(Integer, primary_key=True, index=True)

    supplier_code = Column(
        String(50),
        nullable=False,
        unique=True,
        index=True
    )

    supplier_name = Column(String(150), nullable=False)

    contact_person = Column(String(100), nullable=True)

    email = Column(String(150), nullable=True)

    phone = Column(String(30), nullable=True)

    address = Column(String(300), nullable=True)

    status = Column(
        String(30),
        nullable=False,
        default="Active"
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
