from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.utils.responses import success_response, error_response
from app.models.submission import Submission, SubmissionDocument, StatusHistory
from app.models.user import User
from app.services.procedure_config import RICH_PROCEDURE_CONFIG
from app.extensions import db
import uuid
from datetime import datetime

submission_bp = Blueprint('submission', __name__)

@submission_bp.route('/config', methods=['GET'])
def get_config():
    """Get procedure configuration and rules"""
    import importlib
    import app.services.procedure_config
    importlib.reload(app.services.procedure_config)
    from app.services.procedure_config import RICH_PROCEDURE_CONFIG
    return success_response(RICH_PROCEDURE_CONFIG)

# Helper: Simulation Logic
def run_simulation(submission, user):
    """
    Simulates processing delays:
    - Soumis -> En Révision (0-2 mins)
    - En Révision -> Accepté/Rejeté (>4 mins)
    """
    if submission.status in ['Accepté', 'Rejeté', 'Brouillon']:
        return # Final or not yet submitted
        
    now = datetime.utcnow()
    elapsed_minutes = (now - submission.updated_at).total_seconds() / 60.0
    
    # Transition 1: Soumis -> En Révision (after 1 min)
    if submission.status == 'Soumis' and elapsed_minutes > 1:
        submission.status = 'En Révision'
        hist = StatusHistory(status='En Révision', note="Votre dossier est en cours d'examen par nos services.", submission_id=submission.id)
        db.session.add(hist)
        db.session.commit()
    
    # Transition 2: En Révision -> Final (after 3 mins total)
    if submission.status == 'En Révision' and elapsed_minutes > 3:
        # 80% chance of success, 20% chance of rejection for simulation
        import random
        success = random.random() > 0.2
        
        if success:
            if submission.category == 'reimbursement':
                # Recalculate refund
                from app.services.procedure_config import RICH_PROCEDURE_CONFIG
                rules = RICH_PROCEDURE_CONFIG[submission.category][submission.procedure_type]
                refund = submission.estimated_cost * rules['coverage_rate']
                
                submission.status = 'Accepté'
                submission.decision = 'Accordé'
                submission.actual_cost = submission.estimated_cost
                submission.deducted_amount = refund
                submission.processed_at = now
                
                # Update Plafond
                user.plafond_pending = max(0, user.plafond_pending - refund)
                user.plafond_used += refund
                
                note = f"Demande acceptée. Remboursement de {refund} TND validé."
            else:
                submission.status = 'Accepté'
                note = "Demande validée."
                
            hist = StatusHistory(status='Accepté', note=note, submission_id=submission.id)
        else:
            # Rejection
            submission.status = 'Rejeté'
            submission.decision = 'Refusé'
            reasons = ["Document manquant", "Demande non conforme", "Délai dépassé"]
            reason = random.choice(reasons)
            submission.rejection_reason = reason
            
            if submission.category == 'reimbursement':
                # Release pending plafond
                from app.services.procedure_config import RICH_PROCEDURE_CONFIG
                rules = RICH_PROCEDURE_CONFIG[submission.category][submission.procedure_type]
                refund = submission.estimated_cost * rules['coverage_rate']
                user.plafond_pending = max(0, user.plafond_pending - refund)

            hist = StatusHistory(status='Rejeté', note=f"Demande refusée: {reason}", submission_id=submission.id)
            
        db.session.add(hist)
        db.session.commit()

@submission_bp.route('/<submission_id>/submit', methods=['POST'])
@jwt_required()
def submit_procedure(submission_id):
    """Move a submission from Draft to Submitted"""
    current_user_id = get_jwt_identity()
    sub = Submission.query.filter_by(id=submission_id, user_id=current_user_id).first()
    
    if not sub:
        return error_response("Submission not found", code=404)
    if sub.status != 'Brouillon':
        return error_response(f"Cannot submit a request in {sub.status} status", code=400)
    
    sub.status = 'Soumis'
    sub.updated_at = datetime.utcnow()
    
    hist = StatusHistory(status='Soumis', note="Dossier validé et soumis pour examen", submission_id=sub.id)
    db.session.add(hist)
    db.session.commit()
    
    return success_response({"message": "Submission locked and submitted", "status": "Soumis"})


@submission_bp.route('/<submission_id>/sim-process', methods=['POST'])
@jwt_required()
def force_simulation(submission_id):
    """Dev Tool: Force simulation check immediately"""
    current_user_id = get_jwt_identity()
    sub = Submission.query.filter_by(id=submission_id, user_id=current_user_id).first()
    if not sub: return error_response("Not found", 404)
    
    user = db.session.get(User, int(current_user_id))
    run_simulation(sub, user)
    return success_response({"status": sub.status, "message": "Simulation ran"})

@submission_bp.route('/', methods=['POST'])
@submission_bp.route('/', methods=['POST'])
@jwt_required()
def create_submission():
    """Create a new submission"""
    try:
        current_user_id = get_jwt_identity()
        data = request.get_json()
        
        category = data.get('category')
        proc_type = data.get('procedure_type')
        estimated_cost = data.get('estimated_cost', 0)
        
        # Validation
        from app.services.procedure_config import RICH_PROCEDURE_CONFIG
        if category not in RICH_PROCEDURE_CONFIG:
            return error_response("Invalid category", code=400)
        
        cat_config = RICH_PROCEDURE_CONFIG[category]
        if proc_type not in cat_config:
            return error_response("Invalid procedure type for this category", code=400)
            
        proc_rules = cat_config[proc_type]
        
        # 1. Max Amount Check
        max_amt = proc_rules.get('max_amount', 0)
        if max_amt > 0 and estimated_cost > max_amt:
             return error_response(f"Estimated cost exceeds maximum allowed ({max_amt} TND)", code=400)
        
        # 2. Plafond Check (Only for Reimbursement)
        user = db.session.get(User, int(current_user_id))
        if not user:
            return error_response("User not found", code=404)
    
        if category == 'reimbursement':
            annual = user.calculate_plafond()
            available = annual - user.plafond_used - user.plafond_pending
            
            # Calculate expected reimbursement
            expected_refund = estimated_cost * proc_rules['coverage_rate']
            
            if expected_refund > available:
                return error_response(f"Insufficient plafond. Available: {available}, Required: {expected_refund}", code=400)
                
            # Add to pending
            user.plafond_pending += expected_refund
        
        # Create Submission
        submission = Submission(
            id=str(uuid.uuid4()),
            user_id=user.id,
            category=category,
            procedure_type=proc_type,
            estimated_cost=estimated_cost,
            description=data.get('description', ''),
            status="Brouillon"
        )
        
        db.session.add(submission)
        db.session.flush() # Ensure foreign key constraints can be met

        # Initial History
        history = StatusHistory(
            submission_id=submission.id,
            status="Brouillon", 
            note="Dossier en préparation"
        )
        db.session.add(history)
        
        db.session.commit()
        
        return success_response({
            "message": "Submission created as draft",
            "submission_id": submission.id,
            "status": "Brouillon"
        }, status=201)

    except Exception as e:
        import traceback
        error_details = traceback.format_exc()
        print(f"CRITICAL API ERROR: {error_details}")
        db.session.rollback()
        # Return the error in the response for immediate visibility
        return error_response(f"Internal Server Error: {str(e)} | Details: {error_details}", code=500)

@submission_bp.route('/', methods=['GET'])
@jwt_required()
def list_submissions():
    """List user submissions"""
    current_user_id = get_jwt_identity()
    user = db.session.get(User, int(current_user_id))
    submissions = Submission.query.filter_by(user_id=current_user_id).order_by(Submission.created_at.desc()).all()
    
    # Run passive simulation on list
    for s in submissions:
        run_simulation(s, user)
    
    # Reload after simulation (sometimes needed if status changed, though SQLAlchemy object might update)
    # db.session.commit() # Already committed in helper
    
    return success_response([s.to_dict() for s in submissions])

@submission_bp.route('/<submission_id>', methods=['GET'])
@jwt_required()
def get_submission_detail(submission_id):
    """Get submission details"""
    current_user_id = get_jwt_identity()
    user = db.session.get(User, int(current_user_id))
    sub = Submission.query.filter_by(id=submission_id, user_id=current_user_id).first()
    
    if not sub:
        return error_response("Submission not found", code=404)
        
    run_simulation(sub, user)
        
    data = sub.to_dict()
    # Enhance with history
    data['history'] = [{"status": h.status, "note": h.note, "date": h.created_at.isoformat()} for h in sub.history]
    return success_response(data)

@submission_bp.route('/<submission_id>/documents', methods=['POST'])
@jwt_required()
def upload_document(submission_id):
    """Simulate document upload"""
    current_user_id = get_jwt_identity()
    sub = Submission.query.filter_by(id=submission_id, user_id=current_user_id).first()

    if not sub:
        return error_response("Submission not found", code=404)
        
    data = request.get_json()
    doc_name = data.get('document_name') # e.g. BS1
    file_name = data.get('file_name') # e.g. scan.pdf
    
    if not doc_name or not file_name:
        return error_response("Missing document_name or file_name", code=400)
        
    doc = SubmissionDocument(
        submission_id=sub.id,
        document_name=doc_name,
        file_name=file_name
    )
    db.session.add(doc)
    db.session.commit()
    
    return success_response({"message": "Document uploaded", "document": doc.to_dict()})
