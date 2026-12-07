
from sqlalchemy import text
from app.core.database import engine

try:
    with engine.connect() as connection:
        result = connection.execute(text("SELECT version()"))
        version = result.scalar()

        print("\n===================================")
        print("SOLARPULSE 360 DATABASE CONNECTION")
        print("===================================")
        print("Connection Status: SUCCESS")
        print("Database: solarpulse360")
        print("Server: PostgreSQL")
        print("Version:", version)
        print("===================================\n")

except Exception as error:
    print("\nDATABASE CONNECTION FAILED")
    print("Error:", error)

finally:
    engine.dispose()

