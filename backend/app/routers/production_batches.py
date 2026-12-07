
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.production_batch import ProductionBatch
from app.schemas.production_batch import (
    ProductionBatchCreate,
    ProductionBatchUpdate,
    ProductionBatchResponse,
)


router = APIRouter(
    prefix="/api/production-batches",
    tags=["Production Batches"]
)


# CREATE production batch
@router.post(
    "/",
    response_model=ProductionBatchResponse,
    status_code=status.HTTP_201_CREATED
)
def create_production_batch(
    batch_data: ProductionBatchCreate,
    db: Session = Depends(get_db)
):
    existing_batch = db.query(ProductionBatch).filter(
        ProductionBatch.batch_number == batch_data.batch_number
    ).first()

    if existing_batch:
        raise HTTPException(
            status_code=400,
            detail="Batch number already exists"
        )

    new_batch = ProductionBatch(**batch_data.model_dump())

    db.add(new_batch)
    db.commit()
    db.refresh(new_batch)

    return new_batch


# GET all production batches
@router.get("/", response_model=list[ProductionBatchResponse])
def get_production_batches(db: Session = Depends(get_db)):
    return db.query(ProductionBatch).order_by(
        ProductionBatch.id
    ).all()


# GET production batch by ID
@router.get("/{batch_id}", response_model=ProductionBatchResponse)
def get_production_batch(
    batch_id: int,
    db: Session = Depends(get_db)
):
    batch = db.query(ProductionBatch).filter(
        ProductionBatch.id == batch_id
    ).first()

    if not batch:
        raise HTTPException(
            status_code=404,
            detail="Production batch not found"
        )

    return batch


# UPDATE production batch
@router.put("/{batch_id}", response_model=ProductionBatchResponse)
def update_production_batch(
    batch_id: int,
    batch_data: ProductionBatchUpdate,
    db: Session = Depends(get_db)
):
    batch = db.query(ProductionBatch).filter(
        ProductionBatch.id == batch_id
    ).first()

    if not batch:
        raise HTTPException(
            status_code=404,
            detail="Production batch not found"
        )

    update_data = batch_data.model_dump(exclude_unset=True)

    if "batch_number" in update_data:
        duplicate = db.query(ProductionBatch).filter(
            ProductionBatch.batch_number == update_data["batch_number"],
            ProductionBatch.id != batch_id
        ).first()

        if duplicate:
            raise HTTPException(
                status_code=400,
                detail="Another batch uses this batch number"
            )

    for key, value in update_data.items():
        setattr(batch, key, value)

    db.commit()
    db.refresh(batch)

    return batch


# DELETE production batch
@router.delete("/{batch_id}")
def delete_production_batch(
    batch_id: int,
    db: Session = Depends(get_db)
):
    batch = db.query(ProductionBatch).filter(
        ProductionBatch.id == batch_id
    ).first()

    if not batch:
        raise HTTPException(
            status_code=404,
            detail="Production batch not found"
        )

    db.delete(batch)
    db.commit()

    return {
        "message": "Production batch deleted successfully"
    }
