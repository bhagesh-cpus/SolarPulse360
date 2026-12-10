
import uuid
from pathlib import Path

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
    UploadFile,
    File,
)
from sqlalchemy.orm import Session
from imagekitio import ImageKit

from app.core.database import get_db
from app.core.config import settings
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


# Allowed image formats and maximum upload size
ALLOWED_IMAGE_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}

MAX_IMAGE_SIZE = 5 * 1024 * 1024  # 5 MB


# ImageKit upload endpoint
@router.post("/upload-image")
async def upload_defect_image(
    file: UploadFile = File(...)
):
    if not settings.IMAGEKIT_PRIVATE_KEY:
        raise HTTPException(
            status_code=500,
            detail="ImageKit private key is not configured"
        )

    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG and WEBP images are allowed"
        )

    image_data = await file.read()

    if not image_data:
        raise HTTPException(
            status_code=400,
            detail="Uploaded image is empty"
        )

    if len(image_data) > MAX_IMAGE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="Image size must not exceed 5 MB"
        )

    extension = ALLOWED_IMAGE_TYPES[file.content_type]

    image_name = f"defect_{uuid.uuid4().hex}{extension}"

    try:
        imagekit = ImageKit(
            private_key=settings.IMAGEKIT_PRIVATE_KEY
        )

        upload_response = imagekit.files.upload(
            file=image_data,
            file_name=image_name,
            folder="/solarpulse360/defects"
        )

        if not upload_response.url:
            raise Exception("ImageKit did not return an image URL")

        return {
            "message": "Defect image uploaded successfully",
            "image_url": upload_response.url,
            "file_id": upload_response.file_id
        }

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="Image upload failed. Please check ImageKit configuration and try again."
        )

    finally:
        await file.close()


# CREATE DEFECT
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


# GET ALL DEFECTS
@router.get("/", response_model=list[DefectRecordResponse])
def get_defect_records(db: Session = Depends(get_db)):
    return db.query(DefectRecord).order_by(
        DefectRecord.id.desc()
    ).all()


# GET SINGLE DEFECT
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


# UPDATE DEFECT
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


# DELETE DEFECT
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

