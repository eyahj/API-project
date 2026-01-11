from flask import jsonify
from werkzeug.exceptions import HTTPException
import traceback

class AppException(Exception):
    """Custom exception class for application errors"""
    def __init__(self, message, code=400, details=None):
        super().__init__(message)
        self.message = message
        self.code = code
        self.details = details

def register_error_handlers(app):
    """Register global error handlers"""

    @app.errorhandler(AppException)
    def handle_app_exception(e):
        return jsonify({
            'success': False,
            'message': e.message,
            'details': e.details
        }), e.code

    @app.errorhandler(HTTPException)
    def handle_http_exception(e):
        return jsonify({
            'success': False,
            'message': e.description,
            'code': e.code
        }), e.code

    @app.errorhandler(Exception)
    def handle_generic_exception(e):
        # Log the full traceback here in a real app
        print(traceback.format_exc())
        return jsonify({
            'success': False,
            'message': "Internal Server Error",
            'details': str(e)  # In production, hide this or limit it
        }), 500
