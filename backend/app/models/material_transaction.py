
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.sql import func

from app.core.database import Base


class MaterialTransaction(Base):
    __tablename__ = "material_transactions"

    id = Column(Integer, primary_key=True, index=True)

    inventory_id = Column(
        Integer,
        ForeignKey("inventory.id"),
        nullable=False
    )

    supplier_id = Column(
        Integer,
        ForeignKey("suppliers.id"),
        nullable=True
    )

    transaction_type = Column(
        String(30),
        nullable=False
    )

    quantity = Column(Float, nullable=False)

    reference_number = Column(String(100), nullable=True)

    remarks = Column(String(500), nullable=True)

    transaction_date = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

