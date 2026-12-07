
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers.production_lines import router as production_lines_router
from app.routers.inventory import router as inventory_router

app = FastAPI(
    title="SolarPulse 360",
    description="Solar Manufacturing Execution, Quality and Intelligence Platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routers
app.include_router(production_lines_router)
app.include_router(inventory_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to SolarPulse 360",
        "application": "Solar Manufacturing Intelligence Platform",
        "version": "1.0.0",
        "status": "Online"
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "application": "SolarPulse 360",
        "backend": "FastAPI",
        "database": "PostgreSQL"
    }

    


