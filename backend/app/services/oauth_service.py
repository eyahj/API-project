from google.oauth2 import id_token
from google.auth.transport import requests
from flask import current_app
from app.models.user import User
from app.extensions import db
from datetime import datetime
import string
import random

class OAuthService:
    @staticmethod
    def verify_google_token(token):
        """Verify the Google ID token and return user info"""
        try:
            # Specify the CLIENT_ID of the app that accesses the backend:
            idinfo = id_token.verify_oauth2_token(
                token, 
                requests.Request(), 
                current_app.config['GOOGLE_CLIENT_ID']
            )

            # ID token is valid. Get the user's Google Account ID from the decoded token.
            return idinfo
        except Exception as e:
            print(f"DEBUG: Error verifying Google token: {str(e)}")
            import traceback
            traceback.print_exc()
            return None

    @staticmethod
    def get_or_create_google_user(idinfo):
        """Get existing user or create a new one from Google info"""
        email = idinfo.get('email')
        if not email:
            return None

        user = User.query.filter_by(email=email).first()

        if not user:
            # Create a new user if they don't exist
            # Generate a random password hash since they login via Google
            # but User model requires password_hash (non-nullable)
            random_password = ''.join(random.choices(string.ascii_letters + string.digits, k=16))
            import bcrypt
            salt = bcrypt.gensalt()
            hashed = bcrypt.hashpw(random_password.encode('utf-8'), salt).decode('utf-8')

            # Default values for required fields
            user = User(
                email=email,
                first_name=idinfo.get('given_name', 'User'),
                last_name=idinfo.get('family_name', 'Google'),
                date_of_birth=datetime.strptime('1990-01-01', '%Y-%m-%d').date(), # Default DOB
                filiere='public', # Default filiere
                password_hash=hashed
            )
            db.session.add(user)
            db.session.commit()

        return user
