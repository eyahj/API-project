"""WSGI entry point for Flask application"""
import sys
from pathlib import Path

# Add backend directory to Python path
sys.path.insert(0, str(Path(__file__).parent / 'backend'))

from app.main import create_app

app = create_app()

if __name__ == "__main__":
    app.run()
