
"""
API Endpoints for Section C - Services & Medical Acts
"""
from flask import Blueprint, request
from app.services.section_c_service import SectionCService, section_c_service
from app.utils.responses import success_response

# Triggering server reload to apply SectionCService changes
section_c_bp = Blueprint('section_c', __name__)
service = section_c_service


@section_c_bp.route('/debug-test', methods=['GET'])
def debug_test():
    return success_response({"status": "it works", "version": "v1.1"})

@section_c_bp.route('/services', methods=['GET'])
def get_all_services():
    """
    Get overview of all medical services
    ---
    tags:
      - "Section C: Services & Medical Acts"
    responses:
      200:
        description: Returns a summary of covered consultations, hospitalizations, and APCI diseases.
    """
    data = service.get_all_services()
    return success_response(data)


@section_c_bp.route('/services/<service_id>', methods=['GET'])
def get_service_coverage(service_id):
    """
    Check coverage for a specific medical service
    ---
    tags:
      - "Section C: Services & Medical Acts"
    parameters:
      - name: service_id
        in: path
        type: string
        required: true
        description: ID of the service to check
    responses:
      200:
        description: Coverage details for the requested service.
    """
    data = service.get_service_coverage(service_id)
    return success_response(data)


@section_c_bp.route('/services/search', methods=['GET'])
def search_services():
    """
    Search for medical services
    ---
    tags:
      - "Section C: Services & Medical Acts"
    parameters:
      - name: q
        in: query
        type: string
        description: Search query
      - name: category
        in: query
        type: string
        description: Filter by category
    responses:
      200:
        description: List of services matching the search criteria.
    """
    q = request.args.get('q')
    category = request.args.get('category')
    data = service.search_services(q, category)
    return success_response(data)


@section_c_bp.route('/consultations', methods=['GET'])
def get_consultations():
    """
    Get list of covered consultations
    ---
    tags:
      - "Section C: Services & Medical Acts"
    responses:
      200:
        description: List of covered medical consultations with descriptions and coverage rates.
    """
    data = service.get_consultations_list()
    return success_response(data)


@section_c_bp.route('/hospitalizations', methods=['GET'])
def get_hospitalizations():
    """
    Get list of covered hospitalization acts
    ---
    tags:
      - "Section C: Services & Medical Acts"
    responses:
      200:
        description: List of all medical acts covered under hospitalization.
    """
    data = service.get_hospitalizations_list()
    return success_response(data)


@section_c_bp.route('/hospitalizations/<specialty_id>', methods=['GET'])
def get_hospitalizations_by_specialty(specialty_id):
    """
    Get hospitalization acts by specialty
    ---
    tags:
      - "Section C: Services & Medical Acts"
    parameters:
      - name: specialty_id
        in: path
        type: string
        required: true
        description: ID of the specialty
    responses:
      200:
        description: Hospitalization acts for the requested specialty.
    """
    data = service.get_hospitalizations_by_specialty(specialty_id)
    return success_response(data)


@section_c_bp.route('/hospitalizations/search/code', methods=['GET'])
def search_hospitalization_code():
    """
    Search hospitalization acts by code
    ---
    tags:
      - "Section C: Services & Medical Acts"
    parameters:
      - name: code
        in: query
        type: string
        required: true
        description: Official code of the act (e.g. 05.01.01)
    responses:
      200:
        description: Hospitalization act matching the code.
    """
    code = request.args.get('code')
    data = service.search_hospitalization_by_code(code)
    return success_response(data)


@section_c_bp.route('/medical-acts', methods=['GET'])
def get_medical_acts():
    """
    Get overview of medical acts
    ---
    tags:
      - "Section C: Services & Medical Acts"
    responses:
      200:
        description: Complete list of categorized medical and paramedical acts.
    """
    data = service.get_medical_acts()
    return success_response(data)


@section_c_bp.route('/medical-acts/<category_id>', methods=['GET'])
def get_medical_acts_by_category(category_id):
    """
    Get medical acts by category
    ---
    tags:
      - "Section C: Services & Medical Acts"
    parameters:
      - name: category_id
        in: path
        type: string
        required: true
        description: ID of the category
    responses:
      200:
        description: Medical acts for the requested category.
    """
    data = service.get_medical_acts_by_category(category_id)
    return success_response(data)


@section_c_bp.route('/medical-acts/search/code', methods=['GET'])
def search_medical_act_code():
    """
    Search medical acts by code
    ---
    tags:
      - "Section C: Services & Medical Acts"
    parameters:
      - name: code
        in: query
        type: string
        required: true
        description: Official code of the act (e.g. 40.01)
    responses:
      200:
        description: Medical act matching the code.
    """
    code = request.args.get('code')
    data = service.search_medical_act_by_code(code)
    return success_response(data)


@section_c_bp.route('/medical-acts/prior-approval/<code>', methods=['GET'])
def check_prior_approval(code):
    """
    Check if a medical act requires prior approval
    ---
    tags:
      - "Section C: Services & Medical Acts"
    parameters:
      - name: code
        in: path
        type: string
        required: true
        description: Official code of the act
    responses:
      200:
        description: Status of prior approval requirement.
    """
    data = service.check_prior_approval(code)
    return success_response(data)


@section_c_bp.route('/apci', methods=['GET'])
def get_apci_list():
    """
    Get list of APCI diseases
    ---
    tags:
      - "Section C: Services & Medical Acts"
    responses:
      200:
        description: Complete list of Affections de Longue Durée eligible for 100% coverage.
    """
    data = service.get_apci_list()
    return success_response(data)


@section_c_bp.route('/apci/<apci_id>', methods=['GET'])
def get_apci_disease(apci_id):
    """
    Get details for an APCI disease
    ---
    tags:
      - "Section C: Services & Medical Acts"
    parameters:
      - name: apci_id
        in: path
        type: string
        required: true
        description: ID of the APCI disease
    responses:
      200:
        description: Details and coverage explanation for the requested disease.
    """
    data = service.get_apci_disease(apci_id)
    return success_response(data)


@section_c_bp.route('/apci/eligibility', methods=['GET'])
def check_apci_eligibility():
    """
    Check if a disease is eligible for APCI
    ---
    tags:
      - "Section C: Services & Medical Acts"
    parameters:
      - name: disease
        in: query
        type: string
        required: true
        example: "Diabète"
        description: Name of the disease to check
    responses:
      200:
        description: Eligibility status and related info.
    """
    disease = request.args.get('disease')
    data = service.check_apci_eligibility(disease)
    return success_response(data)


@section_c_bp.route('/health', methods=['GET'])
def section_c_health():
    """
    Health check for Section C API
    ---
    tags:
      - "Section C: Services & Medical Acts"
    responses:
      200:
        description: API health status.
    """
    return success_response({
        "status": "healthy",
        "service": "Section C - Services & Medical Acts API",
        "endpoints": [
            "/services", "/consultations", "/hospitalizations",
            "/medical-acts", "/apci"
        ]
    })
