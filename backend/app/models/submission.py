import uuid
from datetime import datetime
from app.extensions import db

class Submission(db.Model):
    __tablename__ = 'submissions'

    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    
    # Categorization
    category = db.Column(db.String(50), nullable=False) # e.g. 'reimbursement', 'apci'
    procedure_type = db.Column(db.String(50), nullable=False) # e.g. 'consultation_medicale'
    
    # Financials
    estimated_cost = db.Column(db.Float, nullable=False, default=0.0)
    actual_cost = db.Column(db.Float, nullable=True) # Validated after processing
    deducted_amount = db.Column(db.Float, nullable=True, default=0.0) # Actually taken from plafond
    
    # Details
    description = db.Column(db.String(500), nullable=True) # User description/comment
    
    # Status
    status = db.Column(db.String(20), default='Brouillon') # Brouillon, Soumis, En Révision, Accepté, Rejeté
    
    # Status Details
    decision = db.Column(db.String(20), nullable=True)
    rejection_reason = db.Column(db.String(255), nullable=True)
    clerk_notes = db.Column(db.Text, nullable=True)
    
    # Dates
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    processed_at = db.Column(db.DateTime, nullable=True)

    # Relationships
    documents = db.relationship('SubmissionDocument', backref='submission', lazy=True, cascade="all, delete-orphan")
    history = db.relationship('StatusHistory', backref='submission', lazy=True, cascade="all, delete-orphan")
    
    def to_dict(self):
        return {
            'id': self.id,
            'category': self.category,
            'procedure_type': self.procedure_type,
            'estimated_cost': self.estimated_cost,
            'actual_cost': self.actual_cost,
            'status': self.status,
            'decision': self.decision,
            'rejection_reason': self.rejection_reason,
            'deducted_amount': self.deducted_amount,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat(),
            'documents': [doc.to_dict() for doc in self.documents]
        }

class SubmissionDocument(db.Model):
    __tablename__ = 'submission_documents'
    
    id = db.Column(db.Integer, primary_key=True)
    submission_id = db.Column(db.String(36), db.ForeignKey('submissions.id'), nullable=False)
    document_name = db.Column(db.String(100), nullable=False) # e.g., 'BS1'
    file_name = db.Column(db.String(255), nullable=False) # e.g., 'bs1_scan.pdf'
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'document_name': self.document_name,
            'file_name': self.file_name,
            'uploaded_at': self.uploaded_at.isoformat()
        }

class StatusHistory(db.Model):
    __tablename__ = 'status_history'
    
    id = db.Column(db.Integer, primary_key=True)
    submission_id = db.Column(db.String(36), db.ForeignKey('submissions.id'), nullable=False)
    status = db.Column(db.String(20), nullable=False)
    note = db.Column(db.String(255), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class PlafondTransaction(db.Model):
    __tablename__ = 'plafond_transactions'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    submission_id = db.Column(db.String(36), db.ForeignKey('submissions.id'), nullable=True)
    amount = db.Column(db.Float, nullable=False)
    type = db.Column(db.String(20), nullable=False) # 'deduction', 'release', 'reset'
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
