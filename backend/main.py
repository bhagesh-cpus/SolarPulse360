
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware

from app.core.dependencies import get_current_user

# Authentication Router
from app.routers.auth import router as auth_router

# SolarPulse 360 API Routers
from app.routers.production_lines import router as production_lines_router
from app.routers.products import router as products_router
from app.routers.production_batches import router as production_batches_router
from app.routers.production_records import router as production_records_router
from app.routers.quality_inspections import router as quality_inspections_router
from app.routers.defect_records import router as defect_records_router
from app.routers.inventory import router as inventory_router
from app.routers.equipment import router as equipment_router
from app.routers.maintenance_records import router as maintenance_records_router


app = FastAPI(
    title="SolarPulse 360",
    description="Solar Manufacturing Execution, Quality and Intelligence Platform",
    version="1.0.0"
)


# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://solarpulse360-frontend.onrender.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Public Authentication APIs
app.include_router(auth_router)


# Protected SolarPulse 360 APIs
app.include_router(
    production_lines_router,
    dependencies=[Depends(get_current_user)]
)

app.include_router(
    products_router,
    dependencies=[Depends(get_current_user)]
)

app.include_router(
    production_batches_router,
    dependencies=[Depends(get_current_user)]
)

app.include_router(
    production_records_router,
    dependencies=[Depends(get_current_user)]
)

app.include_router(
    quality_inspections_router,
    dependencies=[Depends(get_current_user)]
)

app.include_router(
    defect_records_router,
    dependencies=[Depends(get_current_user)]
)

app.include_router(
    inventory_router,
    dependencies=[Depends(get_current_user)]
)

app.include_router(
    equipment_router,
    dependencies=[Depends(get_current_user)]
)

app.include_router(
    maintenance_records_router,
    dependencies=[Depends(get_current_user)]
)


# Public Home API
@app.get("/")
def home():
    return {
        "message": "Welcome to SolarPulse 360",
        "application": "Solar Manufacturing Intelligence Platform",
        "version": "1.0.0",
        "status": "Online"
    }


# Public Health Check API
@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "application": "SolarPulse 360",
        "backend": "FastAPI",
        "database": "PostgreSQL"
    }










