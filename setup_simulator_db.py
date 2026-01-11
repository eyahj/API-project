import sys
from pathlib import Path

# Project root
root = Path(__file__).parent
sys.path.insert(0, str(root / 'backend'))

from app.main import create_app
from app.extensions import db
from app.models.simulator import ConsultationTariff, LettreCle, ActeImagerie

def setup_db():
    app = create_app('development')
    with app.app_context():
        print("Creating tables...")
        db.create_all()
        
        print("Checking if data exists...")
        if ConsultationTariff.query.first():
            print("Data already exists. Skipping seed.")
            return

        print("Seeding data...")
        # 1. Consultations
        consultations = [
            ConsultationTariff(doctor_type='generaliste', tarif_conventionnel=30.0),
            ConsultationTariff(doctor_type='specialiste', tarif_conventionnel=45.0),
            ConsultationTariff(doctor_type='psychiatre_neurologue', tarif_conventionnel=50.0),
            ConsultationTariff(doctor_type='dentiste', tarif_conventionnel=30.0),
        ]
        
        # 2. Lettres Clés
        lettres = [
            LettreCle(code='KE', description='Acte médical de spécialité', valeur_unitaire=3.0),
            LettreCle(code='KC', description='Acte de chirurgie', valeur_unitaire=6.0),
            LettreCle(code='Z', description='Radiologie', valeur_unitaire=1.5),
            LettreCle(code='S', description='Soins infirmiers', valeur_unitaire=2.0),
            LettreCle(code='B', description='Analyses médicales', valeur_unitaire=1.0),
        ]
        
        # 3. Imaging
        imaging = [
            ActeImagerie(code_acte='IRM_CERVEAU', designation='IRM Cérébrale', type='IRM', forfait_conventionnel=345.0, accord_prealable=True),
            ActeImagerie(code_acte='IRM_RACHIS', designation='IRM Rachidienne', type='IRM', forfait_conventionnel=345.0, accord_prealable=True),
            ActeImagerie(code_acte='TDM_CERVEAU', designation='Scanner (TDM) Cérébral', type='TDM', forfait_conventionnel=105.0, accord_prealable=False),
            ActeImagerie(code_acte='TDM_THORAX', designation='Scanner (TDM) Thoracique', type='TDM', forfait_conventionnel=105.0, accord_prealable=False),
            ActeImagerie(code_acte='SCINTI_MYO', designation='Scintigraphie Myocardique', type='Scintigraphie', forfait_conventionnel=560.0, accord_prealable=True),
        ]
        
        db.session.add_all(consultations + lettres + imaging)
        db.session.commit()
        print("✅ Database setup and seeded successfully!")

if __name__ == "__main__":
    setup_db()
