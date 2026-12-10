
import os
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL",
        "postgresql+psycopg://postgres:YOUR_PASSWORD@localhost:5433/solarpulse360"
    )

    JWT_SECRET_KEY: str = ""

    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    IMAGEKIT_PUBLIC_KEY: str = ""
    IMAGEKIT_PRIVATE_KEY: str = ""
    IMAGEKIT_URL_ENDPOINT: str = ""

    PROJECT_NAME: str = "SolarPulse 360"
    VERSION: str = "1.0.0"

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )


settings = Settings()




