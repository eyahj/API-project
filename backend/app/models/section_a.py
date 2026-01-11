from app.extensions import db
from datetime import datetime

class OverviewSection(db.Model):
    """Main section metadata for Section A overview"""
    __tablename__ = 'overview_section'
    
    id = db.Column(db.String(50), primary_key=True)
    title = db.Column(db.String(255), nullable=False)
    subtitle = db.Column(db.String(255))
    language = db.Column(db.String(5), default='fr')
    version = db.Column(db.String(10))
    last_updated = db.Column(db.Date)
    
    # Relationships
    blocks = db.relationship('OverviewBlock', back_populates='section', cascade='all, delete-orphan')
    categories = db.relationship('OverviewCategory', back_populates='section', cascade='all, delete-orphan')
    key_concepts = db.relationship('OverviewKeyConcept', back_populates='section', cascade='all, delete-orphan')
    next_steps = db.relationship('OverviewNextStep', back_populates='section', cascade='all, delete-orphan')
    
    def __repr__(self):
        return f'<OverviewSection {self.id}: {self.title}>'


class OverviewBlock(db.Model):
    """Content blocks for Section A (intro, who_is_covered, how_it_works, etc.)"""
    __tablename__ = 'overview_blocks'
    
    id = db.Column(db.Integer, primary_key=True)
    section_id = db.Column(db.String(50), db.ForeignKey('overview_section.id'), nullable=False)
    block_key = db.Column(db.String(50), nullable=False, index=True)  # e.g., 'introduction', 'who_is_covered'
    question = db.Column(db.Text)
    content = db.Column(db.Text)
    intro = db.Column(db.Text)  # For sections like what_is_covered, what_is_not_covered
    note = db.Column(db.Text)
    
    # Relationships
    section = db.relationship('OverviewSection', back_populates='blocks')
    lists = db.relationship('OverviewList', back_populates='block', cascade='all, delete-orphan')
    
    def __repr__(self):
        return f'<OverviewBlock {self.block_key}>'


class OverviewList(db.Model):
    """Bullet lists associated with blocks (beneficiaries, steps, exclusions)"""
    __tablename__ = 'overview_lists'
    
    id = db.Column(db.Integer, primary_key=True)
    block_id = db.Column(db.Integer, db.ForeignKey('overview_blocks.id'), nullable=False)
    item_order = db.Column(db.Integer, default=0)  # For ordering items
    item_id = db.Column(db.String(50))  # e.g., 'atmp', 'non_medical' for exclusions
    label = db.Column(db.String(255))
    description = db.Column(db.Text)
    explanation = db.Column(db.Text)  # For exclusions
    
    # Relationship
    block = db.relationship('OverviewBlock', back_populates='lists')
    
    def __repr__(self):
        return f'<OverviewList {self.label}>'


class OverviewCategory(db.Model):
    """Covered services categories (consultations, medical_acts, etc.)"""
    __tablename__ = 'overview_categories'
    
    id = db.Column(db.String(50), primary_key=True)
    section_id = db.Column(db.String(50), db.ForeignKey('overview_section.id'), nullable=False)
    name = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text)
    link = db.Column(db.String(255))
    category_order = db.Column(db.Integer, default=0)  # For ordering
    
    # Relationship
    section = db.relationship('OverviewSection', back_populates='categories')
    
    def __repr__(self):
        return f'<OverviewCategory {self.id}: {self.name}>'


class OverviewKeyConcept(db.Model):
    """Key concepts and definitions (ticket_modérateur, plafond_annuel, etc.)"""
    __tablename__ = 'overview_key_concepts'
    
    id = db.Column(db.String(50), primary_key=True)
    section_id = db.Column(db.String(50), db.ForeignKey('overview_section.id'), nullable=False)
    term = db.Column(db.String(255), nullable=False)
    definition = db.Column(db.Text, nullable=False)
    link = db.Column(db.String(255))  # Optional link for clickable concepts
    concept_order = db.Column(db.Integer, default=0)  # For ordering
    
    # Relationship
    section = db.relationship('OverviewSection', back_populates='key_concepts')
    
    def __repr__(self):
        return f'<OverviewKeyConcept {self.id}: {self.term}>'


class OverviewNextStep(db.Model):
    """Navigation actions and next steps (optional, for future use)"""
    __tablename__ = 'overview_next_steps'
    
    id = db.Column(db.Integer, primary_key=True)
    section_id = db.Column(db.String(50), db.ForeignKey('overview_section.id'), nullable=False)
    label = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text)
    link = db.Column(db.String(255))
    step_order = db.Column(db.Integer, default=0)
    
    # Relationship
    section = db.relationship('OverviewSection', back_populates='next_steps')
    
    def __repr__(self):
        return f'<OverviewNextStep {self.label}>'
