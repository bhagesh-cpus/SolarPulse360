
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.defect_record import DefectRecord
from app.models.production_batch import ProductionBatch
from app.schemas.defect_record import (
    DefectRecordCreate,
    DefectRecordUpdate,
    DefectRecordResponse,
)

router = APIRouter(
    prefix="/api/defect-records",
    tags=["Defect Records"]
)


@router.post(
    "/",
    response_model=DefectRecordResponse,
    status_code=status.HTTP_201_CREATED
)
def create_defect_record(
    defect_data: DefectRecordCreate,
    db: Session = Depends(get_db)
):
    batch = db.query(ProductionBatch).filter(
        ProductionBatch.id == defect_data.batch_id
    ).first()

    if not batch:
        raise HTTPException(
            status_code=404,
            detail="Production batch not found"
        )

    new_defect = DefectRecord(**defect_data.model_dump())

    db.add(new_defect)
    db.commit()
    db.refresh(new_defect)

    return new_defect


@router.get("/", response_model=list[DefectRecordResponse])
def get_defect_records(db: Session = Depends(get_db)):
    return db.query(DefectRecord).order_by(
        DefectRecord.id.desc()
    ).all()


@router.get(
    "/{defect_id}",
    response_model=DefectRecordResponse
)
def get_defect_record(
    defect_id: int,
    db: Session = Depends(get_db)
):
    defect = db.query(DefectRecord).filter(
        DefectRecord.id == defect_id
    ).first()

    if not defect:
        raise HTTPException(
            status_code=404,
            detail="Defect record not found"
        )

    return defect


@router.put(
    "/{defect_id}",
    response_model=DefectRecordResponse
)
def update_defect_record(
    defect_id: int,
    defect_data: DefectRecordUpdate,
    db: Session = Depends(get_db)
):
    defect = db.query(DefectRecord).filter(
        DefectRecord.id == defect_id
    ).first()

    if not defect:
        raise HTTPException(
            status_code=404,
            detail="Defect record not found"
        )

    update_data = defect_data.model_dump(exclude_unset=True)

    if "batch_id" in update_data:
        batch = db.query(ProductionBatch).filter(
            ProductionBatch.id == update_data["batch_id"]
        ).first()

        if not batch:
            raise HTTPException(
                status_code=404,
                detail="Production batch not found"
            )

    for key, value in update_data.items():
        setattr(defect, key, value)

    db.commit()
    db.refresh(defect)

    return defect


@router.delete("/{defect_id}")
def delete_defect_record(
    defect_id: int,
    db: Session = Depends(get_db)
):
    defect = db.query(DefectRecord).filter(
        DefectRecord.id == defect_id
    ).first()

    if not defect:
        raise HTTPException(
            status_code=404,
            detail="Defect record not found"
        )

    db.delete(defect)
    db.commit()

    return {
        "message": "Defect record deleted successfully"
    }
