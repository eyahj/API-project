from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, verify_jwt_in_request
from app.services.auth_service import AuthService
from app.services.oauth_service import OAuthService
from app.utils.responses import success_response, error_response
from app.models.user import User
from app.extensions import db

auth_bp = Blueprint('auth', __name__)

from flask_jwt_extended import jwt_required, get_jwt_identity, verify_jwt_in_request, create_access_token, create_refresh_token

@auth_bp.route('/register', methods=['POST'])
def register():
    """
    Register a new user and return tokens
    ---
    tags:
      - "User Authentication"
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required:
            - first_name
            - last_name
            - date_of_birth
            - filiere
            - email
            - password
          properties:
            first_name:
              type: string
            last_name:
              type: string
            date_of_birth:
              type: string
              format: date
              example: "1990-01-01"
            filiere:
              type: string
              enum: [public, private, reimbursement]
            email:
              type: string
              format: email
            password:
              type: string
              minLength: 6
    responses:
      201:
        description: User registered successfully
      400:
        description: Validation error
    """
    data = request.get_json()
    try:
        user = AuthService.register_user(data)
        
        # Generate tokens for immediate login
        access_token = create_access_token(identity=str(user.id))
        refresh_token = create_refresh_token(identity=str(user.id))
        
        return success_response({
            'message': 'User registered successfully',
            'user': user.to_dict(),
            'access_token': access_token,
            'refresh_token': refresh_token
        }, status=201)
    except ValueError as e:
        return error_response(str(e), code=400)
    except Exception as e:
        import traceback
        traceback.print_exc()
        return error_response(f"Registration failed: {str(e)}", code=500)

@auth_bp.route('/login', methods=['POST'])
def login():
    """
    Authenticate user and get tokens
    ---
    tags:
      - "User Authentication"
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required:
            - email
            - password
          properties:
            email:
              type: string
            password:
              type: string
    responses:
      200:
        description: Login successful
      401:
        description: Invalid credentials
    """
    data = request.get_json()
    if not data or not data.get('email') or not data.get('password'):
        return error_response("Email and password required", code=400)
        
    result = AuthService.authenticate_user(data['email'], data['password'])
    if not result:
        return error_response("Invalid credentials", code=401)
        
    return success_response(result)

@auth_bp.route('/test', methods=['GET'])
def auth_test():
    return jsonify({"message": "Auth route is working", "version": "debug_1"})

@auth_bp.route('/google', methods=['POST'])
def google_auth():
    """
    Authenticate user via Google One Tap/OAuth2
    ---
    tags:
      - "User Authentication"
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required:
            - credential
          properties:
            credential:
              type: string
              description: Google ID Token
    responses:
      200:
        description: Login successful
      401:
        description: Invalid Google token
    """
    data = request.get_json()
    token = data.get('credential')
    print(f"DEBUG: Google auth requested with token length: {len(token) if token else 'None'}")
    
    if not token:
        return error_response("Google token required", code=400)
        
    idinfo = OAuthService.verify_google_token(token)
    if not idinfo:
        print("DEBUG: Google token verification failed")
        return error_response("Invalid Google token", code=401)
        
    print(f"DEBUG: Google token verified for email: {idinfo.get('email')}")
        
    user = OAuthService.get_or_create_google_user(idinfo)
    if not user:
        return error_response("Failed to process user information", code=500)
        
    access_token = create_access_token(identity=str(user.id))
    refresh_token = create_refresh_token(identity=str(user.id))
    
    return success_response({
        'user': user.to_dict(),
        'access_token': access_token,
        'refresh_token': refresh_token
    })

@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_me():
    """
    Get current user profile (Protected)
    ---
    tags:
      - "User Authentication"
    security:
      - Bearer: []
    responses:
      200:
        description: User profile
    """
    current_user_id = get_jwt_identity()
    user = db.session.get(User, int(current_user_id))
    if not user:
        return error_response("User not found", code=404)
        
    return success_response(user.to_dict())

@auth_bp.route('/refresh', methods=['POST'])
@jwt_required(refresh=True)
def refresh():
    """
    Refresh access token
    ---
    tags:
      - "User Authentication"
    security:
      - Bearer: []
    responses:
      200:
        description: New access token
    """
    current_user_id = get_jwt_identity()
    new_token = create_access_token(identity=current_user_id)
    return success_response({'access_token': new_token})

@auth_bp.route('/logout', methods=['POST'])
@jwt_required()
def logout():
    """
    Logout user (blacklist token if enabled, or client-side only)
    ---
    tags:
      - "User Authentication"
    security:
      - Bearer: []
    responses:
      200:
        description: Logout successful
    """
    # Simply return success, client should discard token
    return success_response({'message': 'Successfully logged out'})
