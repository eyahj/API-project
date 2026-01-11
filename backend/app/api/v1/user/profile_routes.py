from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.utils.responses import success_response, error_response
from app.models.user import User
from app.extensions import db

profile_bp = Blueprint('profile', __name__)

@profile_bp.route('/profile', methods=['GET'])
@jwt_required()
def get_profile():
    """
    Get current user profile and plafond details
    ---
    tags:
      - "User Profile"
    security:
      - Bearer: []
    responses:
      200:
        description: Profile details
    """
    current_user_id = get_jwt_identity()
    user = db.session.get(User, int(current_user_id))
    
    if not user:
        return error_response("User not found", code=404)
        
    response_data = {
        "user": user.to_dict(),
        "plafond": {
            "annual_total": user.calculate_plafond(),
            "used": user.plafond_used,
            "pending": user.plafond_pending or 0.0,
            "available": user.calculate_plafond() - user.plafond_used - (user.plafond_pending or 0.0)
        }
    }
    return success_response(response_data)

@profile_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    """
    Update user profile information
    ---
    tags:
      - "User Profile"
    security:
      - Bearer: []
    parameters:
      - in: body
        name: body
        schema:
          type: object
          properties:
            first_name:
              type: string
            last_name:
              type: string
            phone_number:
              type: string
            cin:
              type: string
            cnam_card_number:
              type: string
            dependents:
              type: integer
            elders_at_charge:
              type: integer
            disabled_children:
              type: integer
            has_pregnant_spouse:
              type: boolean
    responses:
      200:
        description: Updated profile
    """
    current_user_id = get_jwt_identity()
    user = db.session.get(User, int(current_user_id))
    
    if not user:
        return error_response("User not found", code=404)
        
    data = request.get_json()
    
    # Update allowed fields
    allowed_fields = [
        'first_name', 'last_name', 'phone_number', 'cin', 'address', 'city', 'governorate',
        'cnam_card_number', 'coverage_type',
        'dependents', 'elders_at_charge', 'disabled_children', 'has_pregnant_spouse'
    ]
    
    for field in allowed_fields:
        if field in data:
            setattr(user, field, data[field])
            
    try:
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return error_response(f"Update failed: {str(e)}", code=400)
        
    return success_response({
        "message": "Profile updated successfully",
        "user": user.to_dict(),
        "plafond_recalculated": user.calculate_plafond()
    })
