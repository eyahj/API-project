import json
import os
import sys
from pathlib import Path
from app.main import create_app
from app.extensions import db
from app.models.db_models import (
    Clinic, Provider, Medication, MedicalDevice, 
    MedicalAct, APCI, HealthcarePathway, ContentBlock, Document
)
from app.models.user import User

app = create_app(os.getenv('FLASK_CONFIG') or 'default')

def init_db():
    with app.app_context():
        print("Creating database tables...")
        db.drop_all()
        db.create_all()
        print("Database initialized.")

def import_section_a():
    """Import Overview and Concepts"""
    with app.app_context():
        print("Importing Section A...")
        data_dir = Path(__file__).parent / "app" / "data" / "section_a"
        files = ["overview.json", "key_concepts.json", "coverage_scope.json", "coverage_exclusions.json"]
        
        for fname in files:
            p = data_dir / fname
            if p.exists():
                with open(p, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    block = ContentBlock(
                        section="A",
                        key=fname.replace(".json", ""),
                        title=data.get("title", data.get("name", fname)),
                        content=data
                    )
                    db.session.add(block)

        # Section C blocks
        c_dir = Path(__file__).parent / "app" / "data" / "section_c"
        c_files = ["consultations.json", "hospitalisations.json"]
        for fname in c_files:
            p = c_dir / fname
            if p.exists():
                with open(p, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    block = ContentBlock(
                        section="C",
                        key=fname.replace(".json", ""),
                        title=data.get("category", {}).get("name", fname),
                        content=data
                    )
                    db.session.add(block)
        db.session.commit()
        print("Section A & blocks imported.")

def import_section_b():
    """Import Pathways (Filieres) and comparison"""
    with app.app_context():
        print("Importing Section B...")
        data_dir = Path(__file__).parent / "app" / "data" / "section_b"
        files = ["filiere_publique.json", "filiere_privee.json", "filiere_remboursement.json"]
        
        for fname in files:
            p = data_dir / fname
            if p.exists():
                with open(p, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    pathway = HealthcarePathway(
                        id=data['id'],
                        name=data['name'],
                        name_ar=data.get('name_ar'),
                        description=data.get('description'),
                        details=data
                    )
                    db.session.add(pathway)
        
        # Comparison data
        comp_p = data_dir / "comparison.json"
        if comp_p.exists():
            with open(comp_p, "r", encoding="utf-8") as f:
                data = json.load(f)
                block = ContentBlock(
                    section="B",
                    key="comparison",
                    title="Comparaison des filières",
                    content=data
                )
                db.session.add(block)
        
        db.session.commit()
        print("Section B imported.")

def import_section_c():
    """Import Acts and APCI"""
    with app.app_context():
        print("Importing Section C...")
        # Acts
        acts_p = Path(__file__).parent / "app" / "data" / "section_c" / "actes_medicaux.json"
        if acts_p.exists():
            with open(acts_p, "r", encoding="utf-8") as f:
                data = json.load(f)
                for cat_id, cat_data in data.get('sample_categories', {}).items():
                    for act in cat_data.get('acts', []):
                        if not db.session.get(MedicalAct, act['code']):
                            m_act = MedicalAct(
                                code=act['code'],
                                name=act['official_name'],
                                name_ar=act.get('name_ar'),
                                category=cat_id,
                                coeff=float(act.get('coeff', 0)),
                                simple_explanation=act.get('simple_explanation'),
                                coverage_details=act.get('coverage')
                            )
                            db.session.add(m_act)
        
        # APCI
        apci_p = Path(__file__).parent / "app" / "data" / "section_c" / "apci.json"
        if apci_p.exists():
            with open(apci_p, "r", encoding="utf-8") as f:
                data = json.load(f)
                for item in data.get('services', []):
                    apci = APCI(
                        id=item['id'],
                        code=item.get('code'),
                        name=item['name'],
                        name_ar=item.get('name_ar'),
                        category=item.get('category')
                    )
                    db.session.add(apci)
        
        db.session.commit()
        print("Section C imported.")

def import_section_d():
    """Import Medications and Devices"""
    with app.app_context():
        print("Importing Section D...")
        # Medications
        med_p = Path(__file__).parent / "app" / "data" / "section_d" / "medications.json"
        if med_p.exists():
            with open(med_p, "r", encoding="utf-8") as f:
                data = json.load(f)
                for m in data.get('medicaments', []):
                    code = str(m['CODE_PCT'])
                    if not db.session.get(Medication, code):
                        med = Medication(
                            code_pct=code,
                            name=m['NOM_COMMERCIAL'],
                            dci=m.get('DCI'),
                            price_public=float(m.get('PRIX_PUBLIC', 0)),
                            price_ref=float(m.get('TARIF_REFERENCE', 0)),
                            category=m.get('CATEGORIE'),
                            dosage=m.get('DOSAGE'),
                            presentation=m.get('PRESENTATION'),
                            reimbursement_rate=m.get('TAUX_DE_REMBOURSEMENT'),
                            ap_required=(m.get('AP') == 'O')
                        )
                        db.session.add(med)
        
        # Devices
        dev_p = Path(__file__).parent / "app" / "data" / "section_d" / "devices.json"
        if dev_p.exists():
            with open(dev_p, "r", encoding="utf-8") as f:
                data = json.load(f)
                devices_dict = data.get('medical_devices', {})
                for cat_key, items in devices_dict.items():
                    if isinstance(items, list):
                        for d in items:
                            if not db.session.get(MedicalDevice, d['code']):
                                dev = MedicalDevice(
                                    id=d['code'],
                                    name=d['name'],
                                    code=d['code'],
                                    category=cat_key,
                                    price=float(d.get('prix', 0)),
                                    reimbursement=d.get('remboursement')
                                )
                                db.session.add(dev)
                    elif isinstance(items, dict):
                        for sub_cat, sub_items in items.items():
                            for d in sub_items:
                                if not db.session.get(MedicalDevice, d['code']):
                                    dev = MedicalDevice(
                                        id=d['code'],
                                        name=d['name'],
                                        code=d['code'],
                                        category=f"{cat_key} > {sub_cat}",
                                        price=float(d.get('prix', 0)),
                                        reimbursement=d.get('remboursement')
                                    )
                                    db.session.add(dev)
        
        db.session.commit()
        print("Section D imported.")

def import_section_e():
    """Import Clinics and Providers"""
    with app.app_context():
        print("Importing Section E...")
        # Clinics
        clin_p = Path(__file__).parent / "app" / "data" / "section_e" / "clinics.json"
        if clin_p.exists():
            with open(clin_p, "r", encoding="utf-8") as f:
                data = json.load(f)
                for item in data.get('clinics', []):
                    if not db.session.get(Clinic, item['id']):
                        clinic = Clinic(
                            id=item['id'],
                            name=item['name'],
                            name_ar=item.get('name_ar'),
                            gouvernorat=item['gouvernorat'],
                            type=item.get('type', 'private'),
                            services=item.get('services', []),
                            lat=item['geo']['lat'] if item.get('geo') else None,
                            lng=item['geo']['lng'] if item.get('geo') else None
                        )
                        db.session.add(clinic)
        
        # Providers
        prov_p = Path(__file__).parent / "app" / "data" / "section_e" / "prestataires.json"
        print(f"Checking providers path: {prov_p} (Exists: {prov_p.exists()})")
        if prov_p.exists():
            try:
                with open(prov_p, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    print(f"Loaded {len(data)} providers from JSON.")
                    # Handle flat list structure
                    for i, item in enumerate(data):
                        if i < 3: print(f"Processing provider {i}: {item.get('NOM')}")
                        # Generate a pseudo-ID because simple JSON list doesn't have one
                        # Using index + 100000 to avoid collisions
                        pid = i + 100000 
                        
                        if not db.session.get(Provider, pid):
                            p = Provider(
                                id=pid,
                                nom=str(item.get('NOM', '')),
                                prenom=str(item.get('PRENOM', '')),
                                adresse=str(item.get('ADRESSE', '')),
                                localite=str(item.get('LOCALITE', '')),
                                gouvernorat=item.get('GOUVERNORAT', ''),
                                code_postal=int(item['CODE_POSTAL']) if item.get('CODE_POSTAL') and str(item['CODE_POSTAL']).isdigit() else None,
                                categorie_prestataire=item.get('categorie_fr', 'Autre'),
                                specialite=item.get('specialite_fr', ''),
                                conventionne=str(item.get('CONVENTIONNé', 'N')),
                                apc=str(item.get('APC', 'NON')),
                                lat=None, # Geocoding would be needed
                                lng=None
                            )
                            db.session.add(p)
                db.session.commit()
                print("Section E Providers imported.")
            except Exception as e:
                print(f"Error importing providers: {e}")
        
        db.session.commit()
        print("Section E imported.")

def import_section_f():
    """Import Documents and Categories"""
    with app.app_context():
        print("Importing Section F...")
        doc_dir = Path(__file__).parent / "app" / "data" / "section_f"
        
        # Categories
        cat_p = doc_dir / "categories.json"
        if cat_p.exists():
            with open(cat_p, "r", encoding="utf-8") as f:
                data = json.load(f)
                block = ContentBlock(
                    section="F",
                    key="document_categories",
                    title="Catégories de documents",
                    content=data
                )
                db.session.add(block)
        
        # Documents (Crawl subdirectories)
        for root, dirs, files in os.walk(doc_dir):
            for file in files:
                if file.endswith(".json") and file != "categories.json":
                    p = Path(root) / file
                    with open(p, "r", encoding="utf-8") as f:
                        data = json.load(f)
                        doc = Document(
                            id=data['id'],
                            code=data.get('code'),
                            name=data['name'],
                            category_id=data['category'],
                            details=data
                        )
                        db.session.add(doc)
        
        db.session.commit()
        print("Section F imported.")

if __name__ == "__main__":
    if len(sys.argv) > 1:
        cmd = sys.argv[1]
        if cmd == "init":
            init_db()
        elif cmd == "all":
            init_db()
            import_section_a()
            import_section_b()
            import_section_c()
            import_section_d()
            import_section_e()
            import_section_f()
        elif cmd == "stats":
            with app.app_context():
                print(f"Content Blocks: {ContentBlock.query.count()}")
                print(f"Pathways: {HealthcarePathway.query.count()}")
                print(f"Medical Acts: {MedicalAct.query.count()}")
                print(f"APCI: {APCI.query.count()}")
                print(f"Medications: {Medication.query.count()}")
                print(f"Devices: {MedicalDevice.query.count()}")
                print(f"Clinics: {Clinic.query.count()}")
                print(f"Providers: {Provider.query.count()}")
                print(f"Documents: {Document.query.count()}")
    else:
        print("Usage: python manage.py [init|all|stats]")
