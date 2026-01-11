import json
import sys
import os
sys.path.append(os.path.join(os.getcwd(), 'backend'))
from app.main import create_app
from app.models.db_models import ContentBlock

app = create_app()
with app.app_context():
    block = ContentBlock.query.filter_by(section='C', key='consultations').first()
    if block:
        services = block.content.get('services', [])
        for s in services:
            if s.get('id') == 'consultation_specialiste_cabinet':
                print(f"ID: {s.get('id')}")
                print(f"Explanation: {s.get('simple_explanation')}")
                break
    else:
        print("Block not found!")
