
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.production_record import ProductionRecord
from app.models.production_batch import ProductionBatch
from app.schemas.production_record import (
    ProductionRecordCreate,
    ProductionRecordUpdate,
    ProductionRecordResponse,
)

router = APIRouter(
    prefix="/api/production-records",
    tags=["Production Records"]
)


@router.post("/", response_model=ProductionRecordResponse, status_code=status.HTTP_201_CREATED)
def create_production_record(
    record_data: ProductionRecordCreate,
    db: Session = Depends(get_db)
):
    batch = db.query(ProductionBatch).filter(
        ProductionBatch.id == record_data.batch_id
    ).first()

    if not batch:
        raise HTTPException(status_code=404, detail="Production batch not found")

    if record_data.good_quantity + record_data.rejected_quantity != record_data.produced_quantity:
        raise HTTPException(
            status_code=400,
            detail="Good quantity plus rejected quantity must equal produced quantity"
        )

    new_record = ProductionRecord(**record_data.model_dump())
    db.add(new_record)
    db.commit()
    db.refresh(new_record)
    return new_record


@router.get("/", response_model=list[ProductionRecordResponse])
def get_production_records(db: Session = Depends(get_db)):
    return db.query(ProductionRecord).order_by(
        ProductionRecord.id.desc()
    ).all()


@router.get("/{record_id}", response_model=ProductionRecordResponse)
def get_production_record(record_id: int, db: Session = Depends(get_db)):
    record = db.query(ProductionRecord).filter(
        ProductionRecord.id == record_id
    ).first()

    if not record:
        raise HTTPException(status_code=404, detail="Production record not found")

    return record


@router.put("/{record_id}", response_model=ProductionRecordResponse)
def update_production_record(
    record_id: int,
    record_data: ProductionRecordUpdate,
    db: Session = Depends(get_db)
):
    record = db.query(ProductionRecord).filter(
        ProductionRecord.id == record_id
    ).first()

    if not record:
        raise HTTPException(status_code=404, detail="Production record not found")

    update_data = record_data.model_dump(exclude_unset=True)

    batch_id = update_data.get("batch_id", record.batch_id)

    batch = db.query(ProductionBatch).filter(
        ProductionBatch.id == batch_id
    ).first()

    if not batch:
        raise HTTPException(status_code=404, detail="Production batch not found")

    produced = update_data.get("produced_quantity", record.produced_quantity)
    good = update_data.get("good_quantity", record.good_quantity)
    rejected = update_data.get("rejected_quantity", record.rejected_quantity)

    if good + rejected != produced:
        raise HTTPException(
            status_code=400,
            detail="Good quantity plus rejected quantity must equal produced quantity"
        )

    for key, value in update_data.items():
        setattr(record, key, value)

    db.commit()
    db.refresh(record)
    return record


@router.delete("/{record_id}")
def delete_production_record(record_id: int, db: Session = Depends(get_db)):
    record = db.query(ProductionRecord).filter(
        ProductionRecord.id == record_id
    ).first()

    if not record:
        raise HTTPException(status_code=404, detail="Production record not found")

    db.delete(record)
    db.commit()

    return {"message": "Production record deleted successfully"}


