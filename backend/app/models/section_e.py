"""
Section E: Healthcare Cartography models
File: backend/app/models/section_e.py
"""

from pydantic import BaseModel, Field
from typing import List, Optional, Dict
from enum import Enum


class ServiceType(str, Enum):
    """Available medical services in clinics"""
    CHIRURGIE = "chirurgie"
    SCANNER = "scanner"
    IRM = "irm"
    CARDIO = "cardio"
    LITHO = "litho"


class ProviderCategory(str, Enum):
    """Categories of healthcare providers"""
    CABINET_MEDICAL = "CABINET MEDICAL INDIVIDUEL"
    CABINET_GROUPE = "CABINET MEDICAL DE GROUPE"
    CABINET_DENTAIRE = "CABINET DE CHIRURGIE DENTAIRE"
    CABINET_KINE = "CABINET DE KINESITHERAPIE"
    OFFICINE = "OFFICINE DE JOUR"
    LABORATOIRE = "LABORATOIRE D'ANALYSES"
    CENTRE_IMAGERIE = "CENTRE D'IMAGERIE MEDICALE"
    MEDECIN = "medecin"
    DENTISTE = "dentiste"
    PARAMEDICAL = "paramedical"
    PHARMACIE = "pharmacie"
    SAGE_FEMME = "sage-femme"
    INFIRMIER = "infirmier"
    ORTHOPHONISTE = "orthophoniste"
    OPTICIEN = "opticien"
    APC = "APC"
    HOPITAL_PUBLIC = "hopital_public"


class Specialty(str, Enum):
    """Medical specialties"""
    MEDECINE_GENERALE = "MEDECINE GENERALE"
    CARDIOLOGIE = "CARDIOLOGIE"
    GYNECOLOGIE = "GYNECOLOGIE-OBSTETRIQUE"
    ORL = "O.R.L."
    OPHTALMOLOGIE = "OPHTALMOLOGIE"
    CHIRURGIE = "CHIRURGIE GENERALE"
    ANESTHESIE = "ANESTHESIE & ANESTHESIE REANIMATION"
    RADIOLOGIE = "RADIOLOGIE (DIAGNOSTIC)"
    PHYSIOTHERAPIE = "PHYSIOTHERAPIE"
    DENTISTE = "MEDECIN DENTISTE"
    PHARMACIEN = "PHARMACIEN D'OFFICINE DE JOUR"
    BIOCHIMIE = "BIOCHIMIE"
    HEMATOLOGIE = "HEMATOLOGIE BIOLOGIQUE"


class GeoLocation(BaseModel):
    """Geographic coordinates"""
    lat: float = Field(..., ge=-90, le=90, description="Latitude")
    lng: float = Field(..., ge=-180, le=180, description="Longitude")


class Clinic(BaseModel):
    """Private clinic affiliated with CNAM"""
    id: str = Field(..., description="Unique clinic identifier")
    name: str = Field(..., description="Clinic name in French")
    name_ar: Optional[str] = Field(None, alias="nameAr", description="Clinic name in Arabic")
    gouvernorat: str = Field(..., description="Governorate")
    type: str = Field(default="private", description="Clinic type")
    services: List[ServiceType] = Field(default_factory=list, description="Available services")
    geo: GeoLocation = Field(..., description="Geographic coordinates")
    
    # Flat coordinates for easier JS access
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    
    # Additional computed fields
    distance: Optional[float] = Field(None, description="Distance from user (km)")
    
    class Config:
        populate_by_name = True
        use_enum_values = True


class Provider(BaseModel):
    """Healthcare provider (doctor, dentist, pharmacist, etc.)"""
    id: int = Field(..., description="Unique provider ID")
    nom: str = Field(..., description="Last name")
    prenom: str = Field(..., description="First name")
    name: Optional[str] = None # Combined name
    name_ar: Optional[str] = Field(None, alias="nameAr", description="Name in Arabic")
    adresse: str = Field(..., description="Street address")
    full_address: Optional[str] = Field(None, alias="fullAddress", description="Complete address")
    code_postal: Optional[int] = Field(None, description="Postal code")
    localite: str = Field(..., description="Locality/City")
    gouvernorat: str = Field(..., description="Governorate")
    specialite: str = Field(..., description="Medical specialty")
    sub_category: Optional[str] = Field(None, alias="subCategory", description="Detailed specialty")
    services_list: List[str] = Field(default_factory=list, alias="servicesList", description="Services/Specialties")
    conventionne: str = Field(..., description="CNAM convention status")
    categorie_prestataire: str = Field(..., description="Provider category")
    apc: str = Field(..., description="APC status")
    
    # Flat coordinates
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    
    # Computed fields
    full_name: Optional[str] = None
    distance: Optional[float] = Field(None, description="Distance from user (km)")
    geo: Optional[Dict[str, float]] = None
    
    class Config:
        populate_by_name = True
        use_enum_values = True
    
    def __init__(self, **data):
        super().__init__(**data)
        self.full_name = f"Dr. {self.prenom} {self.nom}"
        self.name = f"{self.prenom} {self.nom}"
        if self.geo:
            self.latitude = self.geo.get('lat')
            self.longitude = self.geo.get('lng')


class ClinicSearchFilters(BaseModel):
    """Search and filter parameters for clinics"""
    gouvernorat: Optional[str] = None
    services: Optional[List[ServiceType]] = None
    near_lat: Optional[float] = Field(None, ge=-90, le=90)
    near_lng: Optional[float] = Field(None, ge=-180, le=180)
    radius_km: Optional[float] = Field(10, ge=0, le=100, description="Search radius in km")
    search_query: Optional[str] = Field(None, description="Text search in clinic name")
    limit: int = Field(50, ge=1, le=200, description="Maximum results")
    offset: int = Field(0, ge=0, description="Pagination offset")


class ProviderSearchFilters(BaseModel):
    """Search filters for healthcare providers"""
    gouvernorat: Optional[str] = None
    specialite: Optional[str] = None
    categorie: Optional[ProviderCategory] = None
    localite: Optional[str] = None
    conventionne_only: bool = Field(True, description="Only CNAM-affiliated providers")
    apc_capable: Optional[bool] = Field(None, description="APC-capable providers")
    near_lat: Optional[float] = Field(None, ge=-90, le=90)
    near_lng: Optional[float] = Field(None, ge=-180, le=180)
    radius_km: Optional[float] = Field(10, ge=0, le=100)
    search_query: Optional[str] = None
    limit: int = Field(50, ge=1, le=200)
    offset: int = Field(0, ge=0)


class MapBounds(BaseModel):
    """Geographic bounds for map viewport"""
    north: float
    south: float
    east: float
    west: float
