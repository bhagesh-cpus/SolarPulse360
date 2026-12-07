
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.equipment import Equipment
from app.models.maintenance_record import MaintenanceRecord
from app.schemas.maintenance_record import (
    MaintenanceRecordCreate,
    MaintenanceRecordUpdate,
    MaintenanceRecordResponse,
)

router = APIRouter(
    prefix="/api/maintenance-records",
    tags=["Maintenance Records"]
)


@router.get("/", response_model=list[MaintenanceRecordResponse])
def get_maintenance_records(db: Session = Depends(get_db)):
    return (
        db.query(MaintenanceRecord)
        .order_by(MaintenanceRecord.id.desc())
        .all()
    )


@router.post("/", response_model=MaintenanceRecordResponse, status_code=201)
def create_maintenance_record(
    record_data: MaintenanceRecordCreate,
    db: Session = Depends(get_db)
):
    equipment = db.query(Equipment).filter(
        Equipment.id == record_data.equipment_id
    ).first()

    if not equipment:
        raise HTTPException(status_code=404, detail="Equipment not found")

    record = MaintenanceRecord(**record_data.model_dump())

    db.add(record)
    db.commit()
    db.refresh(record)

    return record


@router.get("/{record_id}", response_model=MaintenanceRecordResponse)
def get_maintenance_record(
    record_id: int,
    db: Session = Depends(get_db)
):
    record = db.query(MaintenanceRecord).filter(
        MaintenanceRecord.id == record_id
    ).first()

    if not record:
        raise HTTPException(status_code=404, detail="Maintenance record not found")

    return record


@router.put("/{record_id}", response_model=MaintenanceRecordResponse)
def update_maintenance_record(
    record_id: int,
    record_data: MaintenanceRecordUpdate,
    db: Session = Depends(get_db)
):
    record = db.query(MaintenanceRecord).filter(
        MaintenanceRecord.id == record_id
    ).first()

    if not record:
        raise HTTPException(status_code=404, detail="Maintenance record not found")

    updates = record_data.model_dump(exclude_unset=True)

    if "equipment_id" in updates and updates["equipment_id"] is not None:
        equipment = db.query(Equipment).filter(
            Equipment.id == updates["equipment_id"]
        ).first()

        if not equipment:
            raise HTTPException(status_code=404, detail="Equipment not found")

    for key, value in updates.items():
        setattr(record, key, value)

    db.commit()
    db.refresh(record)

    return record


@router.delete("/{record_id}")
def delete_maintenance_record(
    record_id: int,
    db: Session = Depends(get_db)
):
    record = db.query(MaintenanceRecord).filter(
        MaintenanceRecord.id == record_id
    ).first()

    if not record:
        raise HTTPException(status_code=404, detail="Maintenance record not found")

    db.delete(record)
    db.commit()

    return {"message": "Maintenance record deleted successfully"}
