from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.utils.responses import success_response, error_response
from app.models.user import User
from app.extensions import db

dashboard_bp = Blueprint('dashboard', __name__)

@dashboard_bp.route('/dashboard', methods=['GET'])
@jwt_required()
def get_dashboard():
    """
    Get dashboard summary statistics
    ---
    tags:
      - "Dashboard"
    security:
      - Bearer: []
    responses:
      200:
        description: Dashboard data
    """
    current_user_id = get_jwt_identity()
    user = db.session.get(User, int(current_user_id))
    
    if not user:
        return error_response("User not found", code=404)
        
    total_plafond = user.calculate_plafond()
    # Stub data for submissions (until Section F/G is fully implemented for tracking)
    recent_submissions = [] 
    stats = {
        "total_requests": 0,
        "approved": 0,
        "pending": 0,
        "rejected": 0
    }
        
    dashboard_data = {
        "user": {
            "first_name": user.first_name,
            "last_name": user.last_name,
            "cnam_card_number": user.cnam_card_number or "N/A"
        },
        "plafond": {
            "total": total_plafond,
            "used": user.plafond_used,
            # Pending would come from requests table later
            "pending": 0.0, 
            "available": total_plafond - user.plafond_used,
            "used_percentage": round((user.plafond_used / total_plafond) * 100, 1) if total_plafond > 0 else 0
        },
        "recent_submissions": recent_submissions,
        "stats": stats
    }
    
    return success_response(dashboard_data)
