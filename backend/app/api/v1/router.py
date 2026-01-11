from flask import Blueprint
from app.api.v1.public.section_a import section_a_bp
from app.api.v1.public.section_b import section_b_bp
from app.api.v1.public.section_c import section_c_bp
from app.api.v1.public.section_d import section_d_bp
from app.api.v1.public.section_e import section_e_bp
from app.api.v1.public.section_f import section_f_bp

api_v1 = Blueprint('api_v1', __name__)

# Register sub-blueprints
api_v1.register_blueprint(section_a_bp, url_prefix='/public/section-a')
api_v1.register_blueprint(section_b_bp, url_prefix='/public/section-b')
api_v1.register_blueprint(section_c_bp, url_prefix='/public/section-c')
api_v1.register_blueprint(section_d_bp, url_prefix='/public/section-d')
api_v1.register_blueprint(section_e_bp, url_prefix='/public/section-e')
api_v1.register_blueprint(section_f_bp, url_prefix='/public/section-f')

# Register Auth
from app.api.v1.auth.auth_routes import auth_bp
from app.api.v1.user.profile_routes import profile_bp
from app.api.v1.dashboard.dashboard_routes import dashboard_bp
from app.api.v1.submission.submission_routes import submission_bp
from app.api.v1.simulator.simulator_routes import simulator_bp

api_v1.register_blueprint(auth_bp, url_prefix='/auth')
api_v1.register_blueprint(profile_bp, url_prefix='/user')
api_v1.register_blueprint(dashboard_bp, url_prefix='/dashboard')
api_v1.register_blueprint(submission_bp, url_prefix='/submissions')
api_v1.register_blueprint(simulator_bp, url_prefix='/simulator')


# Health check endpoint
@api_v1.route('/health', methods=['GET'])
def health_check():
    """
    Health check endpoint - System status
    ---
    tags:
      - "Global"
    responses:
      200:
        description: API is running and healthy.
    """
    return {
        "status": "healthy",
        "service": "CNAM Information API"
    }
