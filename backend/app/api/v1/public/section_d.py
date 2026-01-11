
"""
Section D: Medications & Medical Devices Routes
Handles medication lookup, reimbursement info, alternatives, and medical devices
"""

from flask import Blueprint, request
from app.services.section_d_service import SectionDService, section_d_service
from app.utils.responses import success_response, error_response

section_d_bp = Blueprint('section_d', __name__)
service = section_d_service


@section_d_bp.route('/medications', methods=['GET'])
def get_all_medications():
    """
    Get all medications with filtering
    ---
    tags:
      - "Section D: Medications & Devices"
    parameters:
      - name: page
        in: query
        type: integer
        default: 1
      - name: per_page
        in: query
        type: integer
        default: 50
      - name: covered_only
        in: query
        type: boolean
        default: false
      - name: category
        in: query
        type: string
        enum: [E, V, I]
        description: Category (E: Essential, V: Vital, I: Important)
      - name: min_reimbursement
        in: query
        type: integer
    responses:
      200:
        description: Paginated list of medications.
    """
    # Parameters validation is mostly handled by service or type conversion here
    # If type conversion fails, Flask raises BadRequest which error handler catches (or we can catch manually)
    
    try:
        page = int(request.args.get('page', 1))
        per_page = min(int(request.args.get('per_page', 50)), 200)
        covered_only = request.args.get('covered_only', 'false').lower() == 'true'
        category = request.args.get('category', '').upper()
        med_type = request.args.get('type', '').strip()
    except ValueError as e:
        return error_response(f'Invalid parameter values: {str(e)}', code=400)
    
    lang = request.headers.get('Accept-Language', 'fr')[:2]
    
    result = service.get_medications(
        page=page,
        per_page=per_page,
        covered_only=covered_only,
        category=category if category else None,
        med_type=med_type if med_type else None,
        lang=lang
    )
    
    return success_response(result)


@section_d_bp.route('/medications/search', methods=['GET'])
def search_medications():
    """
    Search medications
    ---
    tags:
      - "Section D: Medications & Devices"
    parameters:
      - name: q
        in: query
        type: string
        required: true
        description: Search query (name or DCI)
      - name: covered_only
        in: query
        type: boolean
      - name: limit
        in: query
        type: integer
        default: 20
    responses:
      200:
        description: Search results.
    """
    query = request.args.get('q', '').strip()
    if not query:
        return error_response('Search query (q) is required', code=400)
    
    med_type = request.args.get('type', '').strip()
    limit = min(int(request.args.get('limit', 20)), 100)
    
    lang = request.headers.get('Accept-Language', 'fr')[:2]
    
    results = service.search_medications(
        query=query,
        covered_only=covered_only,
        med_type=med_type if med_type else None,
        limit=limit,
        lang=lang
    )
    
    return success_response({
        'query': query,
        'count': len(results),
        'results': results
    })


@section_d_bp.route('/medications/<code_pct>', methods=['GET'])
def get_medication_details(code_pct):
    """
    Get medication details
    ---
    tags:
      - "Section D: Medications & Devices"
    parameters:
      - name: code_pct
        in: path
        type: string
        required: true
        description: Medication code (CODE_PCT)
    responses:
      200:
        description: Detailed medication information.
      404:
        description: Medication not found.
    """
    lang = request.headers.get('Accept-Language', 'fr')[:2]
    medication = service.get_medication_by_code(code_pct, lang=lang)
    
    if not medication:
        return error_response('Medication not found', code=404, details={'code_pct': code_pct})
    
    return success_response(medication)


@section_d_bp.route('/medications/<code_pct>/alternatives', methods=['GET'])
def get_medication_alternatives(code_pct):
    """
    Get alternative medications (same DCI, similar dosage)
    ---
    tags:
      - "Section D: Medications & Devices"
    parameters:
      - name: code_pct
        in: path
        type: string
        required: true
        description: Medication code (CODE_PCT)
      - name: include_original
        in: query
        type: boolean
        default: false
        description: Include the original medication in results
      - name: cheaper_only
        in: query
        type: boolean
        default: false
        description: Only return medications cheaper than the original
    responses:
      200:
        description: List of alternative medications.
      404:
        description: Medication not found.
    """
    include_original = request.args.get('include_original', 'false').lower() == 'true'
    cheaper_only = request.args.get('cheaper_only', 'false').lower() == 'true'
    
    alternatives = service.get_alternatives(
        code_pct=code_pct,
        include_original=include_original,
        cheaper_only=cheaper_only
    )
    
    if alternatives is None:
        return error_response('Medication not found', code=404, details={'code_pct': code_pct})
    
    return success_response(alternatives)


@section_d_bp.route('/medications/by-dci/<dci>', methods=['GET'])
def get_medications_by_dci(dci):
    """
    Get medications by DCI
    ---
    tags:
      - "Section D: Medications & Devices"
    parameters:
      - name: dci
        in: path
        type: string
        required: true
        description: Active ingredient name (DCI)
      - name: sort_by
        in: query
        type: string
        enum: [price, name]
        default: price
      - name: covered_only
        in: query
        type: boolean
        default: false
    responses:
      200:
        description: List of medications with the specified DCI.
    """
    sort_by = request.args.get('sort_by', 'price')
    covered_only = request.args.get('covered_only', 'false').lower() == 'true'
    
    medications = service.get_medications_by_dci(
        dci=dci.upper(),
        sort_by=sort_by,
        covered_only=covered_only
    )
    
    return success_response({
        'dci': dci.upper(),
        'count': len(medications),
        'medications': medications
    })


@section_d_bp.route('/medications/types', methods=['GET'])
def get_medication_types():
    """
    Get all unique medication types (galenic forms)
    ---
    tags:
      - "Section D: Medications & Devices"
    responses:
      200:
        description: List of all unique medication types.
    """
    types = service.get_medication_types()
    return success_response(types)


@section_d_bp.route('/medications/stats', methods=['GET'])
def get_medication_statistics():
    """
    Get medication database statistics
    ---
    tags:
      - "Section D: Medications & Devices"
    responses:
      200:
        description: Statistics about total medications, coverage, and price ranges.
    """
    stats = service.get_medication_stats()
    return success_response(stats)


# ============= MEDICAL DEVICES ENDPOINTS =============

@section_d_bp.route('/devices', methods=['GET'])
def get_all_devices():
    """
    Get all medical devices
    ---
    tags:
      - "Section D: Medications & Devices"
    parameters:
      - name: category
        in: query
        type: string
      - name: type
        in: query
        type: string
      - name: age_group
        in: query
        type: string
        enum: [child, adult]
    responses:
      200:
        description: List of medical devices.
    """
    category = request.args.get('category', '').strip()
    device_type = request.args.get('type', '').strip()
    age_group = request.args.get('age_group', '').strip()
    
    devices = service.get_devices(
        category=category if category else None,
        device_type=device_type if device_type else None,
        age_group=age_group if age_group else None
    )
    
    return success_response({
        'count': len(devices),
        'filters': {
            'category': category or 'all',
            'type': device_type or 'all',
            'age_group': age_group or 'all'
        },
        'devices': devices
    })


@section_d_bp.route('/devices/types', methods=['GET'])
def get_device_types():
    """
    Get unique device types
    ---
    tags:
      - "Section D: Medications & Devices"
    parameters:
      - name: category
        in: query
        type: string
        description: Filter types by category
    responses:
      200:
        description: List of device types.
    """
    category = request.args.get('category', '').strip()
    types = service.get_device_types(category=category if category else None)
    return success_response(types)


@section_d_bp.route('/devices/search', methods=['GET'])
def search_devices():
    """
    Search medical devices
    ---
    tags:
      - "Section D: Medications & Devices"
    parameters:
      - name: q
        in: query
        type: string
        required: true
        description: Search query (name or code)
      - name: limit
        in: query
        type: integer
        default: 20
    responses:
      200:
        description: Search results.
    """
    query = request.args.get('q', '').strip()
    if not query:
        return error_response('Search query (q) is required', code=400)
    
    limit = min(int(request.args.get('limit', 20)), 100)
    
    results = service.search_devices(query=query, limit=limit)
    
    return success_response({
        'query': query,
        'count': len(results),
        'results': results
    })


@section_d_bp.route('/devices/<code>', methods=['GET'])
def get_device_details(code):
    """
    Get device details
    ---
    tags:
      - "Section D: Medications & Devices"
    parameters:
      - name: code
        in: path
        type: string
        required: true
        description: Device code
    responses:
      200:
        description: Detailed medical device information.
      404:
        description: Device not found.
    """
    device = service.get_device_by_code(code)
    
    if not device:
        return error_response('Device not found', code=404, details={'code': code})
    
    return success_response(device)


@section_d_bp.route('/devices/categories', methods=['GET'])
def get_device_categories():
    """
    Get all device categories
    ---
    tags:
      - "Section D: Medications & Devices"
    responses:
      200:
        description: List of all available device categories and types with counts.
    """
    categories = service.get_device_categories()
    return success_response(categories)


@section_d_bp.route('/devices/stats', methods=['GET'])
def get_device_statistics():
    """
    Get medical devices database statistics
    ---
    tags:
      - "Section D: Medications & Devices"
    responses:
      200:
        description: Statistics about total devices, categories, and age groups.
    """
    stats = service.get_device_stats()
    return success_response(stats)


# ============= HELPER/UTILITY ENDPOINTS =============

@section_d_bp.route('/reimbursement-info', methods=['GET'])
def get_reimbursement_info():
    """
    Get general reimbursement categories information
    ---
    tags:
      - "Section D: Medications & Devices"
    responses:
      200:
        description: Information about medication categories (E, V, I) and prior authorization codes.
    """
    return success_response({
        'categories': {
            'E': {
                'name': 'Essentiel',
                'description': 'Essential medications - typically 70% reimbursement',
                'typical_reimbursement': '70%'
            },
            'V': {
                'name': 'Vital',
                'description': 'Vital medications - typically 100% reimbursement',
                'typical_reimbursement': '100%'
            },
            'I': {
                'name': 'Important',
                'description': 'Important medications - typically 0% reimbursement',
                'typical_reimbursement': '0%'
            }
        },
        'authorization': {
            'AP': {
                'O': 'Requires prior authorization (Accord Préalable)',
                'N': 'No prior authorization required'
            }
        },
        'notes': [
            'Actual reimbursement may vary based on specific conditions',
            'Prior authorization (AP) may be required for certain medications',
            'Reference tariff (TARIF_REFERENCE) is used for reimbursement calculation'
        ]
    })


@section_d_bp.route('/health', methods=['GET'])
def section_d_health():
    """
    Health check for Section D API
    ---
    tags:
      - "Section D: Medications & Devices"
    responses:
      200:
        description: API health status.
    """
    return success_response({
        'status': 'healthy',
        'service': 'Section D - Medications & Medical Devices API',
        'endpoints': [
            '/medications', '/medications/search', '/medications/stats',
            '/devices', '/devices/search', '/devices/categories',
            '/reimbursement-info'
        ]
    })