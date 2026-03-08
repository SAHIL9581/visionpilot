from pydantic_settings import BaseSettings
from functools import lru_cache

class Settings(BaseSettings):
    GEMINI_API_KEY: str
    APP_NAME: str = "VisionPilot"
    APP_VERSION: str = "1.0.0"
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    CORS_ORIGINS: list = ["http://localhost:3000", "http://localhost:3001"]
    FAISS_INDEX_PATH: str = "data/faiss_index"
    SCREENSHOT_DIR: str = "data/screenshots"
    MAX_RETRIES: int = 3
    AGENT_TIMEOUT: int = 60
    LOG_LEVEL: str = "INFO"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"

@lru_cache()
def get_settings():
    return Settings()

settings = get_settings()
