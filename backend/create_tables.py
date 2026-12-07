
from app.core.database import Base, engine
import app.models

print("Creating SolarPulse 360 database tables...")

Base.metadata.create_all(bind=engine)

print("Database tables created successfully!")
