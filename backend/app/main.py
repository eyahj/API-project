# DUMMY COMMENT TO TRIGGER RELOAD - 2
from flask import Flask
from flask_cors import CORS
from flasgger import Swagger
from app.extensions import db, migrate, jwt
from app.errors import register_error_handlers
from config import config

def create_app(config_name='default'):
    """Application factory function"""
    app = Flask(__name__)

    # Load Config
    app.config.from_object(config[config_name])
    
    # Custom template for Swagger Tags
    swagger_template = {
        "swagger": "2.0",
        "info": {
            "title": "CNAM Information API",
            "description": "API documentation for CNAM coverage pathways, services, medications and medical devices.",
            "version": "1.0.0"
        },
        "securityDefinitions": {
            "Bearer": {
                "type": "apiKey",
                "name": "Authorization",
                "in": "header",
                "description": "⚠️ MUST start with 'Bearer ' (e.g. 'Bearer eyJ...'). Just pasting the token will FAIL."
            }
        },
        "tags": [
            {
                "name": "Section A: Overview",
                "description": "General information about CNAM coverage and scope."
            },
            {
                "name": "Section B: Healthcare Pathways",
                "description": "Endpoints related to healthcare filières and cost calculators."
            },
            {
                "name": "Section C: Services & Medical Acts",
                "description": "Details about consultations, hospitalizations, medical acts, and APCI."
            },
            {
                "name": "Section D: Medications & Devices",
                "description": "Lookup and search for medications and medical devices."
            },
            {
                "name": "Section E: Healthcare Cartography",
                "description": "Search for clinics, healthcare providers, and interactive map data."
            },
            {
                "name": "Section F: Documents & Procedures",
                "description": "Catalog of CNAM forms, administrative procedures, and required documents."
            }
        ]
    }

    # Enable CORS
    CORS(app, resources={r"/*": {
        "origins": "*",
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"]
    }})

    # Initialize Extensions
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    
    # Register Error Handlers
    register_error_handlers(app)

    # Register public API blueprints
    from app.api.v1.router import api_v1
    app.register_blueprint(api_v1, url_prefix='/api/v1')
    
    # Ensure models are registered for db.create_all()
    from app.models import simulator

    
    # Register migration blueprint (for admin/setup purposes)
    # from app.api.migrate import migrate_bp
    # app.register_blueprint(migrate_bp, url_prefix='/admin')
    
    # Initialize Swagger
    Swagger(app, template=swagger_template)

    return app

# For direct execution
if __name__ == '__main__':
    app = create_app(os.getenv('FLASK_CONFIG') or 'default')
    app.run()

