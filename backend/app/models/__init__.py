# Import all models to ensure they're registered with SQLAlchemy

# Section A Models
from app.models.section_a import (
    OverviewSection,
    OverviewBlock,
    OverviewList,
    OverviewCategory,
    OverviewKeyConcept,
    OverviewNextStep
)

# Other Models
from app.models.db_models import (
    ContentBlock,
    HealthcarePathway,
    MedicalAct,
    APCI,
    Medication,
    MedicalDevice,
    Clinic,
    Provider,
    Document
)

from app.models.user import User
from app.models.submission import (
    Submission,
    SubmissionDocument,
    StatusHistory,
    PlafondTransaction
)

__all__ = [
    # Section A
    'OverviewSection',
    'OverviewBlock',
    'OverviewList',
    'OverviewCategory',
    'OverviewKeyConcept',
    'OverviewNextStep',
    # General
    'ContentBlock',
    'HealthcarePathway',
    'MedicalAct',
    'APCI',
    'Medication',
    'MedicalDevice',
    'Clinic',
    'Provider',
    'Document',
    'User',
    'Submission',
    'SubmissionDocument',
    'StatusHistory',
    'PlafondTransaction'
]
