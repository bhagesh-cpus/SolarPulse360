
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.equipment import Equipment
from app.schemas.equipment import (
    EquipmentCreate,
    EquipmentUpdate,
    EquipmentResponse,
)

router = APIRouter(
    prefix="/api/equipment",
    tags=["Equipment"]
)


@router.get("/", response_model=list[EquipmentResponse])
def get_equipment(db: Session = Depends(get_db)):
    return db.query(Equipment).order_by(Equipment.id.desc()).all()


@router.post("/", response_model=EquipmentResponse, status_code=201)
def create_equipment(
    equipment_data: EquipmentCreate,
    db: Session = Depends(get_db)
):
    existing = db.query(Equipment).filter(
        Equipment.equipment_code == equipment_data.equipment_code
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Equipment code already exists"
        )

    equipment = Equipment(**equipment_data.model_dump())

    db.add(equipment)
    db.commit()
    db.refresh(equipment)

    return equipment


@router.get("/{equipment_id}", response_model=EquipmentResponse)
def get_equipment_by_id(
    equipment_id: int,
    db: Session = Depends(get_db)
):
    equipment = db.query(Equipment).filter(
        Equipment.id == equipment_id
    ).first()

    if not equipment:
        raise HTTPException(status_code=404, detail="Equipment not found")

    return equipment


@router.put("/{equipment_id}", response_model=EquipmentResponse)
def update_equipment(
    equipment_id: int,
    equipment_data: EquipmentUpdate,
    db: Session = Depends(get_db)
):
    equipment = db.query(Equipment).filter(
        Equipment.id == equipment_id
    ).first()

    if not equipment:
        raise HTTPException(status_code=404, detail="Equipment not found")

    updates = equipment_data.model_dump(exclude_unset=True)

    if "equipment_code" in updates:
        duplicate = db.query(Equipment).filter(
            Equipment.equipment_code == updates["equipment_code"],
            Equipment.id != equipment_id
        ).first()

        if duplicate:
            raise HTTPException(
                status_code=400,
                detail="Equipment code already exists"
            )

    for key, value in updates.items():
        setattr(equipment, key, value)

    db.commit()
    db.refresh(equipment)

    return equipment


@router.delete("/{equipment_id}")
def delete_equipment(
    equipment_id: int,
    db: Session = Depends(get_db)
):
    equipment = db.query(Equipment).filter(
        Equipment.id == equipment_id
    ).first()

    if not equipment:
        raise HTTPException(status_code=404, detail="Equipment not found")

    has_records = db.query(Equipment.id).filter(
        Equipment.id == equipment_id
    ).first()

    if has_records:
        from app.models.maintenance_record import MaintenanceRecord

        linked_record = db.query(MaintenanceRecord).filter(
            MaintenanceRecord.equipment_id == equipment_id
        ).first()

        if linked_record:
            raise HTTPException(
                status_code=400,
                detail="Cannot delete equipment with maintenance records"
            )

    db.delete(equipment)
    db.commit()

    return {"message": "Equipment deleted successfully"}
