# backend/app/api/v1/public/section_b.py
# Section B: Filières & How You Access Care

from flask import Blueprint, request
from app.services.section_b_service import SectionBService, section_b_service
from app.utils.responses import success_response, error_response

section_b_bp = Blueprint('section_b', __name__)

# Use the imported singleton
service = section_b_service

# ============================================================================
# FILIÈRES ENDPOINTS
# ============================================================================

@section_b_bp.route('/health', methods=['GET'])
def section_b_health():
    """
    Health check for Section B API
    ---
    tags:
      - "Section B: Healthcare Pathways"
    responses:
      200:
        description: API health status.
    """
    return success_response(data={"status": "Section B API is healthy"})


@section_b_bp.route('/filieres', methods=['GET'])
def get_filieres():
    """
    Get all healthcare pathways
    ---
    tags:
      - "Section B: Healthcare Pathways"
    responses:
      200:
        description: Returns all 3 healthcare pathways (Public, Private, Reimbursement)
    """
    filieres = service.get_all_filieres()
    return success_response(data=filieres)


@section_b_bp.route('/filieres/<filiere_id>', methods=['GET'])
def get_filiere_detail(filiere_id):
    """
    Get requirements for a specific filière
    ---
    tags:
      - "Section B: Healthcare Pathways"
    parameters:
      - name: filiere_id
        in: path
        type: string
        required: true
        enum: [public, private, reimbursement]
        description: One of ['public', 'private', 'reimbursement']
    responses:
      200:
        description: Detailed information about the filière
      400:
        description: Invalid filiere_id
      404:
        description: Filière not found
    """
    valid_ids = ['public', 'private', 'reimbursement']
    if filiere_id.lower() not in valid_ids:
        return error_response(f"Invalid filiere_id. Must be one of: {', '.join(valid_ids)}", code=400)
    
    filiere = service.get_filiere_detail(filiere_id.lower())
    
    if not filiere:
        return error_response(f"Filière '{filiere_id}' not found", code=404)
    
    return success_response(data=filiere)


@section_b_bp.route('/filieres/compare', methods=['GET'])
def compare_filieres():
    """
    Compare all 3 healthcare pathways
    ---
    tags:
      - "Section B: Healthcare Pathways"
    responses:
      200:
        description: Comprehensive comparison table and recommendations
    """
    comparison = service.compare_filieres()
    return success_response(data=comparison)


@section_b_bp.route('/filieres/recommend', methods=['POST'])
def recommend_filiere():
    """
    Get filière recommendation based on user profile
    ---
    tags:
      - "Section B: Healthcare Pathways"
    parameters:
      - name: body
        in: body
        required: true
        schema:
          type: object
          properties:
            answers:
              type: object
              properties:
                budget:
                  type: string
                  enum: [limited, moderate, flexible]
                preference:
                  type: string
                  enum: [public, private, no_preference]
                can_advance_money:
                  type: boolean
                priority:
                  type: string
                  enum: [cost, freedom, simplicity]
    responses:
      200:
        description: Recommendation results with reasoning
      400:
        description: Invalid request data
    """
    # Get request data
    data = request.get_json()
    
    if not data or 'answers' not in data:
        return error_response("Missing 'answers' in request body", code=400)
    
    answers = data['answers']
    
    # Validate required fields
    required_fields = ['budget', 'preference', 'can_advance_money', 'priority']
    missing_fields = [f for f in required_fields if f not in answers]
    
    if missing_fields:
        return error_response(f"Missing required fields: {', '.join(missing_fields)}", code=400)
    
    # Get recommendation
    recommendation = service.recommend_filiere(answers)
    
    return success_response(data=recommendation)


# ============================================================================
# ADDITIONAL HELPER ENDPOINTS
# ============================================================================

@section_b_bp.route('/filieres/calculator', methods=['POST'])
def calculate_pathway_costs():
    """
    Calculate and compare costs across pathways
    ---
    tags:
      - "Section B: Healthcare Pathways"
    parameters:
      - name: body
        in: body
        required: true
        schema:
          type: object
          properties:
            scenario:
              type: object
              properties:
                consultation_type:
                  type: string
                  enum: [general, specialist]
                includes_analyses:
                  type: boolean
                includes_medications:
                  type: boolean
    responses:
      200:
        description: Cost breakdown for each filière
    """
    data = request.get_json()
    
    if not data or 'scenario' not in data:
        return error_response("Missing 'scenario' in request body", code=400)
    
    costs = service.calculate_pathway_costs(data['scenario'])
    return success_response(data=costs)
