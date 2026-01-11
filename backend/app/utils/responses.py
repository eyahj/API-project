from flask import jsonify

def success_response(data, message="Success", status=200):
    """
    Standardized success response.
    """
    response = {
        'success': True,
        'message': message,
        'data': data
    }
    return jsonify(response), status

def error_response(message, code=400, details=None):
    """
    Standardized error response.
    """
    response = {
        'success': False,
        'message': message
    }
    if details:
        response['details'] = details
    return jsonify(response), code
