
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.inventory import Inventory
from app.schemas.inventory import (
    InventoryCreate,
    InventoryUpdate,
    InventoryResponse
)

router = APIRouter(
    prefix="/api/inventory",
    tags=["Inventory"]
)


@router.get("/", response_model=list[InventoryResponse])
def get_inventory(db: Session = Depends(get_db)):
    return db.query(Inventory).order_by(Inventory.id.desc()).all()


@router.post(
    "/",
    response_model=InventoryResponse,
    status_code=status.HTTP_201_CREATED
)
def create_inventory(
    inventory: InventoryCreate,
    db: Session = Depends(get_db)
):
    existing = db.query(Inventory).filter(
        Inventory.material_code == inventory.material_code
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Material code already exists."
        )

    new_item = Inventory(**inventory.model_dump())

    db.add(new_item)
    db.commit()
    db.refresh(new_item)

    return new_item


@router.get("/{inventory_id}", response_model=InventoryResponse)
def get_inventory_item(
    inventory_id: int,
    db: Session = Depends(get_db)
):
    item = db.query(Inventory).filter(
        Inventory.id == inventory_id
    ).first()

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Inventory item not found."
        )

    return item


@router.put("/{inventory_id}", response_model=InventoryResponse)
def update_inventory(
    inventory_id: int,
    inventory: InventoryUpdate,
    db: Session = Depends(get_db)
):
    item = db.query(Inventory).filter(
        Inventory.id == inventory_id
    ).first()

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Inventory item not found."
        )

    update_data = inventory.model_dump(exclude_unset=True)

    if "material_code" in update_data:
        duplicate = db.query(Inventory).filter(
            Inventory.material_code == update_data["material_code"],
            Inventory.id != inventory_id
        ).first()

        if duplicate:
            raise HTTPException(
                status_code=400,
                detail="Material code already exists."
            )

    for field, value in update_data.items():
        setattr(item, field, value)

    db.commit()
    db.refresh(item)

    return item


@router.delete("/{inventory_id}")
def delete_inventory(
    inventory_id: int,
    db: Session = Depends(get_db)
):
    item = db.query(Inventory).filter(
        Inventory.id == inventory_id
    ).first()

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Inventory item not found."
        )

    db.delete(item)
    db.commit()

    return {
        "message": "Inventory item deleted successfully",
        "id": inventory_id
    }



