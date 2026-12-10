
from app.core.database import Base, engine
from app.models.user import User

print("Creating SolarPulse 360 users table...")

User.__table__.create(bind=engine, checkfirst=True)

print("Users table is ready!")
