from datetime import datetime
from app.extensions import db

class User(db.Model):
    """User model for authentication"""
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(256), nullable=False)
    
    # Personal Info
    first_name = db.Column(db.String(64), nullable=False)
    last_name = db.Column(db.String(64), nullable=False)
    date_of_birth = db.Column(db.Date, nullable=False)
    cin = db.Column(db.String(20), unique=True, nullable=True)
    phone_number = db.Column(db.String(20), nullable=True)
    governorate = db.Column(db.String(50), nullable=True)
    city = db.Column(db.String(50), nullable=True)
    address = db.Column(db.String(200), nullable=True)
    
    # CNAM Info
    # Enum: 'public', 'private', 'reimbursement'
    # CNAM Info
    # Enum: 'public', 'private', 'reimbursement'
    filiere = db.Column(db.String(20), nullable=False)
    cnam_card_number = db.Column(db.String(30), unique=True, nullable=True)
    coverage_type = db.Column(db.String(50), nullable=True) # e.g. "Régime général"

    # Family / Plafond Factors
    dependents = db.Column(db.Integer, default=0)
    elders_at_charge = db.Column(db.Integer, default=0)
    disabled_children = db.Column(db.Integer, default=0)
    has_pregnant_spouse = db.Column(db.Boolean, default=False)
    
    # Plafond Cache (Optional, but useful for performance/history)
    plafond_used = db.Column(db.Float, default=0.0) 
    plafond_pending = db.Column(db.Float, default=0.0)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f'<User {self.email}>'

    def calculate_plafond(self):
        """Calculate the annual plafond based on family situation"""
        # Base limits based on children/dependents count
        base_plafonds = {
            0: 450,
            1: 675,
            2: 900,
            3: 1125,
            4: 1350
        }
        # Cap dependents at 4 for base calculation
        base_dep = min(self.dependents or 0, 4)
        total = base_plafonds.get(base_dep, 450)
        
        # Additions
        total += (self.elders_at_charge or 0) * 100
        total += (self.disabled_children or 0) * 100
        total += 150 # Dental (Fixed)
        
        if self.has_pregnant_spouse:
            total += 150
            
        return total

    def to_dict(self):
        return {
            'id': self.id,
            'email': self.email,
            'first_name': self.first_name,
            'last_name': self.last_name,
            'date_of_birth': self.date_of_birth.isoformat() if self.date_of_birth else None,
            'filiere': self.filiere,
            'cin': self.cin,
            'phone_number': self.phone_number,
            'governorate': self.governorate,
            'city': self.city,
            'address': self.address,
            'cnam_card_number': self.cnam_card_number,
            'coverage_type': self.coverage_type,
            'dependents': self.dependents,
            'elders_at_charge': self.elders_at_charge,
            'disabled_children': self.disabled_children,
            'has_pregnant_spouse': self.has_pregnant_spouse,
            'has_pregnant_spouse': self.has_pregnant_spouse,
            'plafond_calculated': self.calculate_plafond(),
            'plafond_used': self.plafond_used,
            'plafond_pending': self.plafond_pending,
            'created_at': self.created_at.isoformat()
        }
