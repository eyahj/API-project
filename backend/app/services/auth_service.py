from datetime import datetime, timedelta
from flask_jwt_extended import create_access_token, create_refresh_token
from app.extensions import db, jwt
from app.models.user import User
import bcrypt

class AuthService:
    """Service for handling user authentication"""
    
    @staticmethod
    def register_user(data):
        """Register a new user"""
        required_fields = ['first_name', 'last_name', 'date_of_birth', 'filiere', 'email', 'password']
        for field in required_fields:
            val = data.get(field)
            if not val:
                raise ValueError(f"Missing required field: {field}")
                
        # Validate Filiere
        if data['filiere'] not in ['public', 'private', 'reimbursement']:
             raise ValueError("Invalid filiere. Must be 'public', 'private', or 'reimbursement'")

        # Check existing user
        if User.query.filter_by(email=data['email']).first():
            raise ValueError("Email already registered")
            
        # Hash password
        salt = bcrypt.gensalt()
        hashed = bcrypt.hashpw(data['password'].encode('utf-8'), salt).decode('utf-8')
        
        # Parse Date of Birth
        try:
            dob = datetime.strptime(data['date_of_birth'], '%Y-%m-%d').date()
        except ValueError:
            raise ValueError("Invalid date format. Use YYYY-MM-DD")
        
        new_user = User(
            first_name=data['first_name'],
            last_name=data['last_name'],
            date_of_birth=dob,
            filiere=data['filiere'],
            email=data['email'],
            password_hash=hashed
        )
        
        db.session.add(new_user)
        db.session.commit()
        
        return new_user

    @staticmethod
    def authenticate_user(email, password):
        """Authenticate user and return tokens"""
        user = User.query.filter_by(email=email).first()
        if not user:
            return None
            
        if not bcrypt.checkpw(password.encode('utf-8'), user.password_hash.encode('utf-8')):
            return None
            
        access_token = create_access_token(identity=str(user.id))
        refresh_token = create_refresh_token(identity=str(user.id))
        
        return {
            'user': user.to_dict(),
            'access_token': access_token,
            'refresh_token': refresh_token
        }
