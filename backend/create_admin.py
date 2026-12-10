
from getpass import getpass

from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models.user import User


def create_admin():
    db = SessionLocal()

    try:
        print("\nSolarPulse 360 - Admin Account Setup\n")

        full_name = input("Enter Admin full name: ").strip()
        email = input("Enter Admin email: ").strip().lower()

        if not full_name or not email:
            print("Name and email are required.")
            return

        existing_user = db.query(User).filter(
            User.email == email
        ).first()

        if existing_user:
            print("An account with this email already exists.")
            return

        password = getpass("Create Admin password: ")
        confirm_password = getpass("Confirm Admin password: ")

        if len(password) < 12:
            print("Password must contain at least 12 characters.")
            return

        if password != confirm_password:
            print("Passwords do not match.")
            return

        admin = User(
            full_name=full_name,
            email=email,
            hashed_password=hash_password(password),
            role="Admin",
            is_active=True
        )

        db.add(admin)
        db.commit()

        print("\nAdmin account created successfully!")
        print("You can now log in to SolarPulse 360.")

    except Exception as error:
        db.rollback()
        print("Admin creation failed:", error)

    finally:
        db.close()


if __name__ == "__main__":
    create_admin()
