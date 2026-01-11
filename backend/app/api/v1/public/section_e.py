
"""
Section E: Healthcare Cartography API endpoints
File: backend/app/api/v1/public/section_e.py
"""

from flask import Blueprint, request
from app.services.section_e_service import SectionEService
from app.models.section_e import (
    ClinicSearchFilters, ServiceType, ProviderSearchFilters, ProviderCategory
)
from app.utils.responses import success_response, error_response

# Create blueprint
section_e_bp = Blueprint('section_e', __name__)

# Initialize service
section_e_service = SectionEService()


@section_e_bp.route('/clinics', methods=['GET'])
def get_clinics():
    """
    Get list of CNAM-affiliated clinics with optional filtering
    ---
    tags:
      - "Section E: Healthcare Cartography"
    parameters:
      - name: gouvernorat
        in: query
        type: string
        description: Filter by governorate
      - name: services
        in: query
        type: string
        description: Comma-separated list of services (chirurgie,scanner,irm,cardio,litho)
      - name: search
        in: query
        type: string
        description: Text search in clinic name
      - name: near_lat
        in: query
        type: number
      - name: near_lng
        in: query
        type: number
      - name: radius_km
        in: query
        type: number
        default: 10
      - name: limit
        in: query
        type: integer
        default: 50
      - name: offset
        in: query
        type: integer
        default: 0
    responses:
      200:
        description: A list of clinics
    """
    try:
        # Parse query parameters
        services_param = request.args.get('services', '')
        services = [ServiceType(s.strip()) for s in services_param.split(',') if s.strip()]
        
        filters = ClinicSearchFilters(
            gouvernorat=request.args.get('gouvernorat'),
            services=services if services else None,
            search_query=request.args.get('search'),
            near_lat=float(request.args.get('near_lat')) if request.args.get('near_lat') else None,
            near_lng=float(request.args.get('near_lng')) if request.args.get('near_lng') else None,
            radius_km=float(request.args.get('radius_km', 10)),
            limit=int(request.args.get('limit', 50)),
            offset=int(request.args.get('offset', 0))
        )
    except ValueError as e:
        return error_response(f'Invalid parameter: {str(e)}', code=400)
    
    results = section_e_service.search_clinics(filters)
    return success_response(results)


@section_e_bp.route('/clinics/<clinic_id>', methods=['GET'])
def get_clinic_detail(clinic_id: str):
    """
    Get detailed information about a specific clinic
    ---
    tags:
      - "Section E: Healthcare Cartography"
    parameters:
      - name: clinic_id
        in: path
        type: string
        required: true
        description: Unique identifier of the clinic
    responses:
      200:
        description: Clinic details
      404:
        description: Clinic not found
    """
    clinic = section_e_service.get_clinic_by_id(clinic_id)
    if not clinic:
        return error_response('Clinic not found', code=404)
    return success_response(clinic)


@section_e_bp.route('/providers', methods=['GET'])
def get_providers():
    """
    Get list of healthcare providers with optional filtering
    ---
    tags:
      - "Section E: Healthcare Cartography"
    parameters:
      - name: gouvernorat
        in: query
        type: string
        description: Filter by governorate
      - name: specialite
        in: query
        type: string
        description: Filter by specialty (e.g. CARDIOLOGIE)
      - name: categorie
        in: query
        type: string
        enum: [medecin, dentiste, sage_femme, infirmier, physiotherapeute, opticien, orthophoniste, orthoptiste, laboratoire, radiologie, clinique, pharmacie]
        description: Filter by category (doctor, pharmacy, laboratory, etc.)
      - name: localite
        in: query
        type: string
        description: Filter by locality
      - name: conventionne_only
        in: query
        type: boolean
        default: true
        description: Show only CNAM-affiliated providers
      - name: apc_capable
        in: query
        type: boolean
        description: Filter by providers capable of APC
      - name: search
        in: query
        type: string
        description: Text search in name
      - name: near_lat
        in: query
        type: number
      - name: near_lng
        in: query
        type: number
      - name: radius_km
        in: query
        type: number
        default: 10
      - name: limit
        in: query
        type: integer
        default: 50
      - name: offset
        in: query
        type: integer
        default: 0
    responses:
      200:
        description: A list of providers
    """
    try:
        filters = ProviderSearchFilters(
            gouvernorat=request.args.get('gouvernorat'),
            specialite=request.args.get('specialite'),
            categorie=request.args.get('categorie'),
            localite=request.args.get('localite'),
            conventionne_only=request.args.get('conventionne_only', 'true').lower() == 'true',
            apc_capable=None if request.args.get('apc_capable') is None else request.args.get('apc_capable').lower() == 'true',
            search_query=request.args.get('search'),
            near_lat=float(request.args.get('near_lat')) if request.args.get('near_lat') else None,
            near_lng=float(request.args.get('near_lng')) if request.args.get('near_lng') else None,
            radius_km=float(request.args.get('radius_km', 10)),
            limit=int(request.args.get('limit', 50)),
            offset=int(request.args.get('offset', 0))
        )
    except ValueError as e:
        return error_response(f'Invalid parameter: {str(e)}', code=400)
    
    results = section_e_service.search_providers(filters)
    return success_response(results)


@section_e_bp.route('/providers/<int:provider_id>', methods=['GET'])
def get_provider_detail(provider_id: int):
    """
    Get detailed information about a specific healthcare provider
    ---
    tags:
      - "Section E: Healthcare Cartography"
    parameters:
      - name: provider_id
        in: path
        type: integer
        required: true
        description: Unique identifier of the provider
    responses:
      200:
        description: Provider details
      404:
        description: Provider not found
    """
    provider = section_e_service.get_provider_by_id(provider_id)
    if not provider:
        return error_response('Provider not found', code=404)
    return success_response(provider)


@section_e_bp.route('/stats/gouvernorats', methods=['GET'])
def get_governorate_stats():
    """
    Get healthcare statistics by governorate
    ---
    tags:
      - "Section E: Healthcare Cartography"
    responses:
      200:
        description: Statistics including clinic and provider counts
    """
    stats = section_e_service.get_governorate_stats()
    return success_response({
        'total_gouvernorats': len(stats),
        'gouvernorats': stats
    })


@section_e_bp.route('/bounds', methods=['GET'])
def get_map_bounds():
    """
    Get geographic bounds for map display
    ---
    tags:
      - "Section E: Healthcare Cartography"
    parameters:
      - name: type
        in: query
        type: string
        enum: [tunisia, clinics, providers, all]
        default: tunisia
        description: Entity type to calculate bounds for
      - name: gouvernorat
        in: query
        type: string
        description: Limit bounds to a specific governorate
    responses:
      200:
        description: Map coordinates for bounding box
    """
    bounds_type = request.args.get('type', 'tunisia')
    gouvernorat = request.args.get('gouvernorat')
    
    if bounds_type == 'tunisia':
        bounds = section_e_service.get_tunisia_bounds()
    else:
        entities = []
        if bounds_type in ['clinics', 'all']:
            clinics = section_e_service.load_clinics()
            if gouvernorat:
                clinics = [c for c in clinics if c.gouvernorat.upper() == gouvernorat.upper()]
            entities.extend(clinics)
        
        if bounds_type in ['providers', 'all']:
            providers = section_e_service.load_providers()
            if gouvernorat:
                providers = [p for p in providers if p.gouvernorat.upper() == gouvernorat.upper()]
            providers = [p for p in providers if p.geo]
            entities.extend(providers)
        
        bounds = section_e_service.calculate_bounds(entities)
        if not bounds:
            bounds = section_e_service.get_tunisia_bounds()
    
    return success_response(bounds.dict())


@section_e_bp.route('/clusters', methods=['GET'])
def get_entity_clusters():
    """
    Get clustered entities for map display
    ---
    tags:
      - "Section E: Healthcare Cartography"
    parameters:
      - name: type
        in: query
        type: string
        enum: [clinics, providers, all]
        default: all
      - name: gouvernorat
        in: query
        type: string
      - name: threshold_km
        in: query
        type: number
        default: 2.0
        description: Minimum distance between clusters
    responses:
      200:
        description: List of clusters and individual entities
    """
    try:
        cluster_type = request.args.get('type', 'all')
        gouvernorat = request.args.get('gouvernorat')
        threshold = float(request.args.get('threshold_km', 2.0))
    except (ValueError, TypeError):
         # Default or error in conversion
         threshold = 2.0
         cluster_type = 'all'

    entities = []
    if cluster_type in ['clinics', 'all']:
        clinics = section_e_service.load_clinics()
        if gouvernorat:
            clinics = [c for c in clinics if c.gouvernorat.upper() == gouvernorat.upper()]
        entities.extend(clinics)
    
    if cluster_type in ['providers', 'all']:
        providers = section_e_service.load_providers()
        if gouvernorat:
            providers = [p for p in providers if p.gouvernorat.upper() == gouvernorat.upper()]
        providers = [p for p in providers if p.geo]
        entities.extend(providers)
    
    clusters = section_e_service.cluster_nearby_entities(entities, threshold)
    return success_response({
        'total_entities': len(entities),
        'total_clusters': len(clusters),
        'clusters': clusters
    })


@section_e_bp.route('/services', methods=['GET'])
def get_available_services():
    """
    Get list of all available services and specialties
    ---
    tags:
      - "Section E: Healthcare Cartography"
    responses:
      200:
        description: Master list of available filtering options
    """
    from app.models.db_models import Provider as ProviderTable
    from app.extensions import db
    
    # Get all unique specialties from DB
    specialties = [r[0] for r in db.session.query(ProviderTable.specialite).distinct().all() if r[0]]
    
    return success_response({
        'clinic_services': [s.value for s in ServiceType],
        'provider_categories': [c.value for c in ProviderCategory],
        'common_specialties': sorted(specialties)
    })
