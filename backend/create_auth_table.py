
from app.core.database import Base, engine
from app.models.user import User


def create_auth_table():
    print("Creating users table...")

    User.__table__.create(
        bind=engine,
        checkfirst=True
    )

    print("Users table is ready!")


if __name__ == "__main__":
    create_auth_table()
