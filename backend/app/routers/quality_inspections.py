
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.quality_inspection import QualityInspection
from app.models.production_batch import ProductionBatch
from app.schemas.quality_inspection import (
    QualityInspectionCreate,
    QualityInspectionUpdate,
    QualityInspectionResponse,
)

router = APIRouter(
    prefix="/api/quality-inspections",
    tags=["Quality Inspections"]
)


@router.post(
    "/",
    response_model=QualityInspectionResponse,
    status_code=status.HTTP_201_CREATED
)
def create_quality_inspection(
    inspection_data: QualityInspectionCreate,
    db: Session = Depends(get_db)
):
    batch = db.query(ProductionBatch).filter(
        ProductionBatch.id == inspection_data.batch_id
    ).first()

    if not batch:
        raise HTTPException(
            status_code=404,
            detail="Production batch not found"
        )

    if (
        inspection_data.passed_quantity
        + inspection_data.rejected_quantity
        != inspection_data.inspected_quantity
    ):
        raise HTTPException(
            status_code=400,
            detail="Passed quantity plus rejected quantity must equal inspected quantity"
        )

    new_inspection = QualityInspection(
        **inspection_data.model_dump()
    )

    db.add(new_inspection)
    db.commit()
    db.refresh(new_inspection)

    return new_inspection


@router.get("/", response_model=list[QualityInspectionResponse])
def get_quality_inspections(db: Session = Depends(get_db)):
    return db.query(QualityInspection).order_by(
        QualityInspection.id.desc()
    ).all()


@router.get(
    "/{inspection_id}",
    response_model=QualityInspectionResponse
)
def get_quality_inspection(
    inspection_id: int,
    db: Session = Depends(get_db)
):
    inspection = db.query(QualityInspection).filter(
        QualityInspection.id == inspection_id
    ).first()

    if not inspection:
        raise HTTPException(
            status_code=404,
            detail="Quality inspection not found"
        )

    return inspection


@router.put(
    "/{inspection_id}",
    response_model=QualityInspectionResponse
)
def update_quality_inspection(
    inspection_id: int,
    inspection_data: QualityInspectionUpdate,
    db: Session = Depends(get_db)
):
    inspection = db.query(QualityInspection).filter(
        QualityInspection.id == inspection_id
    ).first()

    if not inspection:
        raise HTTPException(
            status_code=404,
            detail="Quality inspection not found"
        )

    update_data = inspection_data.model_dump(exclude_unset=True)

    batch_id = update_data.get("batch_id", inspection.batch_id)

    batch = db.query(ProductionBatch).filter(
        ProductionBatch.id == batch_id
    ).first()

    if not batch:
        raise HTTPException(
            status_code=404,
            detail="Production batch not found"
        )

    inspected = update_data.get(
        "inspected_quantity", inspection.inspected_quantity
    )
    passed = update_data.get(
        "passed_quantity", inspection.passed_quantity
    )
    rejected = update_data.get(
        "rejected_quantity", inspection.rejected_quantity
    )

    if passed + rejected != inspected:
        raise HTTPException(
            status_code=400,
            detail="Passed quantity plus rejected quantity must equal inspected quantity"
        )

    for key, value in update_data.items():
        setattr(inspection, key, value)

    db.commit()
    db.refresh(inspection)

    return inspection


@router.delete("/{inspection_id}")
def delete_quality_inspection(
    inspection_id: int,
    db: Session = Depends(get_db)
):
    inspection = db.query(QualityInspection).filter(
        QualityInspection.id == inspection_id
    ).first()

    if not inspection:
        raise HTTPException(
            status_code=404,
            detail="Quality inspection not found"
        )

    db.delete(inspection)
    db.commit()

    return {
        "message": "Quality inspection deleted successfully"
    }
