import sys
import os
sys.path.append(os.getcwd())
from app import create_app
from app.services.section_d_service import SectionDService

app = create_app()
service = SectionDService()
with app.app_context():
    result = service.get_medications(page=1, per_page=1)
    print("--- SERVICE OUTPUT ---")
    print(result['medications'][0])
    print("--- END OUTPUT ---")
