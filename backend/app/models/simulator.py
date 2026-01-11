from app.extensions import db

class ConsultationTariff(db.Model):
    __tablename__ = 'consultation_tariffs'
    id = db.Column(db.Integer, primary_key=True)
    doctor_type = db.Column(db.String(50), nullable=False) # generaliste, specialiste, psychiatre, dentiste
    tarif_conventionnel = db.Column(db.Float, nullable=False)
    notes = db.Column(db.Text, nullable=True)

class LettreCle(db.Model):
    __tablename__ = 'lettres_cles'
    id = db.Column(db.Integer, primary_key=True)
    code = db.Column(db.String(10), unique=True, nullable=False) # KE, KC, Z, S, I
    description = db.Column(db.Text, nullable=True)
    valeur_unitaire = db.Column(db.Float, nullable=False)
    conditions = db.Column(db.Text, nullable=True)

class ActeImagerie(db.Model):
    __tablename__ = 'actes_imagerie'
    id = db.Column(db.Integer, primary_key=True)
    code_acte = db.Column(db.String(20), unique=True, nullable=False)
    designation = db.Column(db.Text, nullable=False)
    type = db.Column(db.String(20), nullable=False) # IRM, TDM, Scintigraphie
    forfait_conventionnel = db.Column(db.Float, nullable=False)
    accord_prealable = db.Column(db.Boolean, default=False)
    notes = db.Column(db.Text, nullable=True)
