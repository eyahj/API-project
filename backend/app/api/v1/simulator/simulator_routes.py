from flask import Blueprint, request, jsonify
from app.utils.responses import success_response, error_response
from app.models.simulator import ConsultationTariff, LettreCle, ActeImagerie
from app.extensions import db
from flask_jwt_extended import jwt_required

simulator_bp = Blueprint('simulator', __name__)

@simulator_bp.route('/consultation', methods=['POST'])
def simulate_consultation():
    data = request.get_json()
    doctor_type = data.get('doctor_type')
    filiere = data.get('filiere', 'private')
    
    tariff = ConsultationTariff.query.filter_by(doctor_type=doctor_type).first()
    if not tariff:
        return error_response("Type de médecin non trouvé", code=404)
        
    total = tariff.tarif_conventionnel
    
    # Simple coverage logic (example)
    if filiere == 'public':
        user_part = 0 # Fully covered in public
        cnam_part = total
    elif filiere == 'private':
        # Partiel (Ticket modérateur)
        cnam_part = total * 0.8
        user_part = total * 0.2
    else: # reimbursement
        cnam_part = total * 0.5 # Example
        user_part = total * 0.5
        
    return success_response({
        "type": "consultation",
        "doctor_type": doctor_type,
        "filiere": filiere,
        "tarif_conventionnel": total,
        "cnam_part": round(cnam_part, 3),
        "user_part": round(user_part, 3),
        "explanation": f"Basé sur le tarif conventionnel de {total} DT."
    })

@simulator_bp.route('/medical-act', methods=['POST'])
def simulate_medical_act():
    data = request.get_json()
    code = data.get('lettre_cle')
    cotation = data.get('cotation', 0)
    
    lc = LettreCle.query.filter_by(code=code).first()
    if not lc:
        return error_response("Lettre clé non trouvée", code=404)
        
    total = lc.valeur_unitaire * cotation
    
    return success_response({
        "type": "medical_act",
        "lettre_cle": code,
        "cotation": cotation,
        "valeur_unitaire": lc.valeur_unitaire,
        "tarif_total": round(total, 3),
        "coverage": "Pris en charge selon la nomenclature CNAM",
        "explanation": f"Calcul: {lc.valeur_unitaire} DT x {cotation}"
    })

@simulator_bp.route('/imaging', methods=['POST'])
def simulate_imaging():
    data = request.get_json()
    code_acte = data.get('code_acte')
    
    acte = ActeImagerie.query.filter_by(code_acte=code_acte).first()
    if not acte:
        return error_response("Acte d'imagerie non trouvé", code=404)
        
    return success_response({
        "type": "imaging",
        "code_acte": code_acte,
        "designation": acte.designation,
        "forfait_conventionnel": acte.forfait_conventionnel,
        "accord_prealable": acte.accord_prealable,
        "explanation": f"Cet acte est soumis à un forfait de {acte.forfait_conventionnel} DT."
    })

@simulator_bp.route('/types', methods=['GET'])
def get_types():
    consultations = [c.doctor_type for c in ConsultationTariff.query.all()]
    lettres = [{"code": l.code, "desc": l.description} for l in LettreCle.query.all()]
    imaging = [{"code": i.code_acte, "name": i.designation, "type": i.type} for i in ActeImagerie.query.all()]
    
    return success_response({
        "consultations": consultations,
        "lettres_cles": lettres,
        "imaging": imaging
    })

@simulator_bp.route('/seed', methods=['GET'])
def seed_data():
    """Temporary route to seed data reliably and create tables"""
    try:
        db.create_all()
        # 1. Consultations
        if not ConsultationTariff.query.first():
            consultations = [
                ConsultationTariff(doctor_type='generaliste', tarif_conventionnel=30.0),
                ConsultationTariff(doctor_type='specialiste', tarif_conventionnel=45.0),
                ConsultationTariff(doctor_type='psychiatre_neurologue', tarif_conventionnel=50.0),
                ConsultationTariff(doctor_type='dentiste', tarif_conventionnel=30.0),
            ]
            db.session.add_all(consultations)
        
        # 2. Lettres Clés
        if not LettreCle.query.first():
            lettres = [
                LettreCle(code='KE', description='Acte médical de spécialité', valeur_unitaire=3.0),
                LettreCle(code='KC', description='Acte de chirurgie', valeur_unitaire=6.0),
                LettreCle(code='Z', description='Radiologie', valeur_unitaire=1.5),
                LettreCle(code='S', description='Soins infirmiers', valeur_unitaire=2.0),
                LettreCle(code='B', description='Analyses médicales', valeur_unitaire=1.0),
            ]
            db.session.add_all(lettres)
        
        # 3. Imaging
        if not ActeImagerie.query.first():
            imaging = [
                ActeImagerie(code_acte='IRM_CERVEAU', designation='IRM Cérébrale', type='IRM', forfait_conventionnel=345.0, accord_prealable=True),
                ActeImagerie(code_acte='IRM_RACHIS', designation='IRM Rachidienne', type='IRM', forfait_conventionnel=345.0, accord_prealable=True),
                ActeImagerie(code_acte='TDM_CERVEAU', designation='Scanner (TDM) Cérébral', type='TDM', forfait_conventionnel=105.0, accord_prealable=False),
                ActeImagerie(code_acte='TDM_THORAX', designation='Scanner (TDM) Thoracique', type='TDM', forfait_conventionnel=105.0, accord_prealable=False),
                ActeImagerie(code_acte='SCINTI_MYO', designation='Scintigraphie Myocardique', type='Scintigraphie', forfait_conventionnel=560.0, accord_prealable=True),
            ]
            db.session.add_all(imaging)
            
        db.session.commit()
        return success_response({"message": "Data seeded successfully"})
    except Exception as e:
        db.session.rollback()
        return error_response(str(e), code=500)

