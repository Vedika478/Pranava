from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    # App
    APP_NAME: str = "PRANAVĀ API"
    DEBUG: bool = True

    # Security
    SECRET_KEY: str = "pranava-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    # Database
    DATABASE_URL: str = "sqlite:///./pranava.db"

    # OpenAQ
    OPENAQ_API_URL: str = "https://api.openaq.org/v3"

    # Delhi default
    DEFAULT_CITY: str = "Delhi"
    DEFAULT_COUNTRY: str = "IN"

    class Config:
        env_file = ".env"


@lru_cache()
def get_settings():
    return Settings()


settings = get_settings()
