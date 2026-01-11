from flask import Blueprint, request
from app.services.section_a_service import SectionAService
from app.utils.responses import success_response

section_a_bp = Blueprint('section_a', __name__)
# Re-instantiate service to ensure fresh data
service = SectionAService()
print("Section A Service initialized.")

@section_a_bp.route('/overview', methods=['GET'])
def get_overview():
    """
    Get Section A overview
    ---
    tags:
      - "Section A: Overview"
    responses:
      200:
        description: Returns a general overview of the section.
    """
    data = service.get_overview()
    return success_response(data)

@section_a_bp.route('/coverage/scope', methods=['GET'])
def get_coverage_scope():
    """
    Get coverage scope information
    ---
    tags:
      - "Section A: Overview"
    parameters:
      - name: category
        in: query
        type: string
        description: Filtering by category
    responses:
      200:
        description: List of items in the coverage scope.
    """
    category = request.args.get('category')
    data = service.get_coverage_scope(category)
    return success_response(data)

@section_a_bp.route('/coverage/exclusions', methods=['GET'])
def get_coverage_exclusions():
    """
    Get coverage exclusions
    ---
    tags:
      - "Section A: Overview"
    responses:
      200:
        description: List of exclusions that are not covered.
    """
    data = service.get_coverage_exclusions()
    return success_response(data)

@section_a_bp.route('/key-concepts', methods=['GET'])
def get_key_concepts():
    """
    Get key concepts
    ---
    tags:
      - "Section A: Overview"
    parameters:
      - name: concept
        in: query
        type: string
        description: Look for specific concept
    responses:
      200:
        description: Returns a list of core concepts or detailed conceptual explanation.
    """
    concept = request.args.get('concept')
    data = service.get_key_concepts(concept)
    return success_response(data)
