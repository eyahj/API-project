import sys
import os
sys.path.append(os.getcwd())
from app import create_app
from app.models.db_models import Medication

app = create_app()
with app.app_context():
    meds = Medication.query.limit(10).all()
    print("--- MEDICATION DATA AUDIT ---")
    for m in meds:
        print(f"CODE: {m.code_pct} | NAME: {m.name} | DCI: {m.dci} | PRICE: {m.price_public}")
    print("--- END AUDIT ---")
