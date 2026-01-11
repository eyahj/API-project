from flask import jsonify

def success_response(data, message="Success"):
    """Format success response"""
    return {
        'success': True,
        'message': message,
        'data': data
    }

def error_response(message, code=400):
    """Format error response"""
    return {
        'success': False,
        'message': message
    }, code

def api_response(data=None, error=None, status=200):
    """
    Format API response - used for both success and error responses
    
    Args:
        data: Response data (for success responses)
        error: Error message (for error responses)
        status: HTTP status code (default 200)
    
    Returns:
        Tuple of (response dict, status code)
    """
    if error:
        return jsonify({
            'success': False,
            'error': error
        }), status
    
    return jsonify({
        'success': True,
        'data': data
    }), status
