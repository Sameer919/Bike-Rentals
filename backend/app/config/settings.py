from pydantic_settings import BaseSettings
from typing import List
import os

# Resolve SQLite database file absolutely relative to settings.py
default_db_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "san_and_sand.db"))
default_db_url = f"sqlite+aiosqlite:///{default_db_path}"

# 1. Resolve and fix postgresql driver connection strings dynamically for asyncpg compatibility
db_url = os.getenv("DATABASE_URL")
if db_url:
    # Convert legacy postgres:// to postgresql:// protocol
    if db_url.startswith("postgres://"):
        db_url = db_url.replace("postgres://", "postgresql://", 1)
    # Automatically bridge sync postgresql:// to async postgresql+asyncpg://
    if db_url.startswith("postgresql://") and not db_url.startswith("postgresql+asyncpg://"):
        db_url = db_url.replace("postgresql://", "postgresql+asyncpg://", 1)
    os.environ["DATABASE_URL"] = db_url
else:
    # Override invalid localhost/127.0.0.1 DATABASE_URL in Vercel production environment
    env_db_url = os.getenv("DATABASE_URL")
    if env_db_url and ("localhost" in env_db_url or "127.0.0.1" in env_db_url) and (os.getenv("VERCEL") or os.getenv("NODE_ENV") == "production"):
        os.environ["DATABASE_URL"] = default_db_url

# 2. Append FRONTEND_URL to backend CORS origins dynamically
env_frontend = os.getenv("FRONTEND_URL")
if env_frontend:
    existing_cors = os.getenv("BACKEND_CORS_ORIGINS", "")
    new_cors = f"{existing_cors},{env_frontend}" if existing_cors else env_frontend
    os.environ["BACKEND_CORS_ORIGINS"] = new_cors

# 3. Handle environment variable name fallbacks from different hosting services
if os.getenv("JWT_SECRET"):
    os.environ["SECRET_KEY"] = os.getenv("JWT_SECRET", "")
if os.getenv("RAZORPAY_KEY"):
    os.environ["RAZORPAY_KEY_ID"] = os.getenv("RAZORPAY_KEY", "")



class Settings(BaseSettings):
    PROJECT_NAME: str = "San & Sand Goa Bike Rentals API"
    API_V1_STR: str = "/api"
    
    # CORS Configuration
    BACKEND_CORS_ORIGINS: List[str] = ["http://localhost:3000"]
    
    # JWT Auth Configuration
    SECRET_KEY: str = "supersecretkey_san_and_sand_goa_ride_2026"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 120
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    # Database Configuration
    DATABASE_URL: str = default_db_url

    
    # Razorpay Keys
    RAZORPAY_KEY_ID: str = ""
    RAZORPAY_KEY_SECRET: str = ""
    
    # UPI Payee configuration for custom scan payments
    UPI_PAYEE_ID: str = "8050455546@ybl"
    UPI_PAYEE_NAME: str = "San & Sand Goa Rentals"
    
    # OpenAI API Key
    OPENAI_API_KEY: str = ""

    class Config:
        case_sensitive = True
        env_file = ".env"

settings = Settings()
