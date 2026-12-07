from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.sql import func

from app.core.database import Base


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    product_code = Column(String(50), nullable=False, unique=True, index=True)
    product_name = Column(String(150), nullable=False)
    product_type = Column(String(100), nullable=False)
    power_rating = Column(Float, nullable=False)
    unit = Column(String(20), nullable=False, default="W")
    status = Column(String(30), nullable=False, default="Active")
    created_at = Column(DateTime(timezone=True), server_default=func.now())