
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.production_line import ProductionLine
from app.schemas.production_line import (
    ProductionLineCreate,
    ProductionLineUpdate,
    ProductionLineResponse,
)

router = APIRouter(
    prefix="/api/production-lines",
    tags=["Production Lines"]
)


@router.post("/", response_model=ProductionLineResponse, status_code=status.HTTP_201_CREATED)
def create_production_line(
    line_data: ProductionLineCreate,
    db: Session = Depends(get_db)
):
    existing_line = db.query(ProductionLine).filter(
        ProductionLine.line_name == line_data.line_name
    ).first()

    if existing_line:
        raise HTTPException(status_code=400, detail="Production line already exists")

    new_line = ProductionLine(**line_data.model_dump())
    db.add(new_line)
    db.commit()
    db.refresh(new_line)

    return new_line


@router.get("/", response_model=list[ProductionLineResponse])
def get_production_lines(db: Session = Depends(get_db)):
    return db.query(ProductionLine).order_by(ProductionLine.id).all()


@router.get("/{line_id}", response_model=ProductionLineResponse)
def get_production_line(line_id: int, db: Session = Depends(get_db)):
    line = db.query(ProductionLine).filter(
        ProductionLine.id == line_id
    ).first()

    if not line:
        raise HTTPException(status_code=404, detail="Production line not found")

    return line


@router.put("/{line_id}", response_model=ProductionLineResponse)
def update_production_line(
    line_id: int,
    line_data: ProductionLineUpdate,
    db: Session = Depends(get_db)
):
    line = db.query(ProductionLine).filter(
        ProductionLine.id == line_id
    ).first()

    if not line:
        raise HTTPException(status_code=404, detail="Production line not found")

    update_data = line_data.model_dump(exclude_unset=True)

    if "line_name" in update_data:
        duplicate = db.query(ProductionLine).filter(
            ProductionLine.line_name == update_data["line_name"],
            ProductionLine.id != line_id
        ).first()

        if duplicate:
            raise HTTPException(status_code=400, detail="Another production line uses this name")

    for key, value in update_data.items():
        setattr(line, key, value)

    db.commit()
    db.refresh(line)

    return line


@router.delete("/{line_id}")
def delete_production_line(line_id: int, db: Session = Depends(get_db)):
    line = db.query(ProductionLine).filter(
        ProductionLine.id == line_id
    ).first()

    if not line:
        raise HTTPException(status_code=404, detail="Production line not found")

    db.delete(line)
    db.commit()

    return {"message": "Production line deleted successfully"}
