
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Existing API Routers
from app.routers.production_lines import router as production_lines_router
from app.routers.products import router as products_router
from app.routers.production_batches import router as production_batches_router
from app.routers.production_records import router as production_records_router
from app.routers.quality_inspections import router as quality_inspections_router
from app.routers.defect_records import router as defect_records_router
from app.routers.inventory import router as inventory_router

# New Equipment and Maintenance API Routers
from app.routers.equipment import router as equipment_router
from app.routers.maintenance_records import router as maintenance_records_router


# FastAPI Application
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
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register Existing API Routers
app.include_router(production_lines_router)
app.include_router(products_router)
app.include_router(production_batches_router)
app.include_router(production_records_router)
app.include_router(quality_inspections_router)
app.include_router(defect_records_router)
app.include_router(inventory_router)

# Register New API Routers
app.include_router(equipment_router)
app.include_router(maintenance_records_router)


# Home API
@app.get("/")
def home():
    return {
        "message": "Welcome to SolarPulse 360",
        "application": "Solar Manufacturing Intelligence Platform",
        "version": "1.0.0",
        "status": "Online"
    }


# Health Check API
@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "application": "SolarPulse 360",
        "backend": "FastAPI",
        "database": "PostgreSQL"
    }








