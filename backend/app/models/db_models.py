from app.extensions import db
from datetime import datetime

# --- Shared & Infrastructure ---

class ContentBlock(db.Model):
    """Stores static content for Section A and general overviews"""
    __tablename__ = 'content_blocks'
    id = db.Column(db.Integer, primary_key=True)
    section = db.Column(db.String(50), index=True) # A, B, C, D, E, F
    key = db.Column(db.String(100), index=True)     # e.g., 'overview', 'scope'
    title = db.Column(db.String(255))
    content = db.Column(db.JSON)
    language = db.Column(db.String(10), default='fr')

# --- Section B: Pathways ---

class HealthcarePathway(db.Model):
    """Section B: Filières de soins"""
    __tablename__ = 'healthcare_pathways'
    id = db.Column(db.String(50), primary_key=True) # public, private, reimbursement
    name = db.Column(db.String(100), nullable=False)
    name_ar = db.Column(db.String(100))
    description = db.Column(db.Text)
    details = db.Column(db.JSON) # rules, benefits, etc.

# --- Section C: Services & Acts ---

class MedicalAct(db.Model):
    """Section C: Nomenclature des actes médicaux"""
    __tablename__ = 'medical_acts'
    code = db.Column(db.String(50), primary_key=True)
    name = db.Column(db.Text, nullable=False)
    name_ar = db.Column(db.Text)
    category = db.Column(db.String(100), index=True)
    coeff = db.Column(db.Float)
    simple_explanation = db.Column(db.Text)
    coverage_details = db.Column(db.JSON)

class APCI(db.Model):
    """Section C: List of APCI (Long-term illnesses)"""
    __tablename__ = 'apci_list'
    id = db.Column(db.String(50), primary_key=True)
    code = db.Column(db.String(50))
    name = db.Column(db.String(255), nullable=False)
    name_ar = db.Column(db.String(255))
    category = db.Column(db.String(100))

# --- Section D: Medications & Devices ---

class Medication(db.Model):
    """Section D: Médicaments conventionnés"""
    __tablename__ = 'medications'
    code_pct = db.Column(db.String(50), primary_key=True)
    name = db.Column(db.String(255), nullable=False, index=True)
    dci = db.Column(db.String(255), index=True)
    price_public = db.Column(db.Float)
    price_ref = db.Column(db.Float)
    category = db.Column(db.String(50))
    dosage = db.Column(db.String(100))
    presentation = db.Column(db.String(255))
    reimbursement_rate = db.Column(db.String(20))
    ap_required = db.Column(db.Boolean, default=False) # Accord Préalable

class MedicalDevice(db.Model):
    """Section D: Dispositifs médicaux"""
    __tablename__ = 'medical_devices'
    id = db.Column(db.String(50), primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    code = db.Column(db.String(50), index=True)
    category = db.Column(db.String(100))
    price = db.Column(db.Float)
    reimbursement = db.Column(db.String(50))

# --- Section E: Cartography ---

class Clinic(db.Model):
    __tablename__ = 'clinics'
    id = db.Column(db.String(50), primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    name_ar = db.Column(db.String(255))
    gouvernorat = db.Column(db.String(100), nullable=False, index=True)
    type = db.Column(db.String(50), default='private')
    services = db.Column(db.JSON)
    lat = db.Column(db.Float)
    lng = db.Column(db.Float)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Provider(db.Model):
    __tablename__ = 'providers'
    id = db.Column(db.Integer, primary_key=True)
    nom = db.Column(db.String(255), nullable=False)
    prenom = db.Column(db.String(255), nullable=False)
    name_ar = db.Column(db.String(255))
    adresse = db.Column(db.Text)
    code_postal = db.Column(db.Integer)
    localite = db.Column(db.String(100), index=True)
    gouvernorat = db.Column(db.String(100), nullable=False, index=True)
    specialite = db.Column(db.String(255), index=True)
    conventionne = db.Column(db.String(50))
    categorie_prestataire = db.Column(db.String(255))
    apc = db.Column(db.String(50))
    lat = db.Column(db.Float)
    lng = db.Column(db.Float)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

# --- Section F: Documents & Procedures ---

class Document(db.Model):
    """Section F: Formulaires et procédures administratives"""
    __tablename__ = 'documents'
    id = db.Column(db.String(50), primary_key=True)
    code = db.Column(db.String(50), index=True)
    name = db.Column(db.String(255), nullable=False)
    category_id = db.Column(db.String(50), nullable=False, index=True)
    details = db.Column(db.JSON) # when_to_use, requirements, submission, etc.
