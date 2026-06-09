import sys
import os

# Add backend directory to system path so that internal app imports work seamlessly
sys.path.append(os.path.join(os.path.dirname(__file__), "backend"))

# Load environment variables from backend/.env if it exists and no root .env exists
backend_env = os.path.join(os.path.dirname(__file__), "backend", ".env")
if os.path.exists(backend_env) and not os.path.exists(".env"):
    try:
        from dotenv import load_dotenv
        load_dotenv(backend_env)
    except ImportError:
        pass

# Import the FastAPI application instance
from app.main import app
