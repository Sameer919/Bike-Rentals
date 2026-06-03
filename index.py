import sys
import os

# Add backend directory to system path so that internal app imports work seamlessly
sys.path.append(os.path.join(os.path.dirname(__file__), "..", "backend"))

# Import the FastAPI application instance
from app.main import app
