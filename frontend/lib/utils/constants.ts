export const API_BASE_URL = 'http://localhost:5000/api/v1';

export const API_ROUTES = {
  // Auth
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    ME: '/auth/me',
    GOOGLE_LOGIN: '/auth/google',
  },
  
  // Section A
  SECTION_A: {
    OVERVIEW: '/public/section-a/overview',
    COVERAGE_SCOPE: '/public/section-a/coverage/scope',
    EXCLUSIONS: '/public/section-a/coverage/exclusions',
    KEY_CONCEPTS: '/public/section-a/key-concepts',
  },
  
  // Section B
  SECTION_B: {
    FILIERES: '/public/section-b/filieres',
    FILIERE_BY_ID: (id: string) => `/public/section-b/filieres/${id}`,
    COMPARE: '/public/section-b/filieres/compare',
    CALCULATOR: '/public/section-b/filieres/calculator',
    RECOMMEND: '/public/section-b/filieres/recommend',
    REQUIREMENTS: (id: string) => `/public/section-b/filieres/requirements/${id}`,
  },
  
  // Section C
  SECTION_C: {
    SERVICES: '/public/section-c/services',
    SERVICES_SEARCH: '/public/section-c/services/search',
    SERVICE_BY_ID: (id: string) => `/public/section-c/services/${id}`,
    CONSULTATIONS: '/public/section-c/consultations',
    MEDICAL_ACTS: '/public/section-c/medical-acts',
    MEDICAL_ACTS_BY_CATEGORY: (categoryId: string) => `/public/section-c/medical-acts/${categoryId}`,
    MEDICAL_ACTS_SEARCH: '/public/section-c/medical-acts/search/code',
    PRIOR_APPROVAL: (code: string) => `/public/section-c/medical-acts/prior-approval/${code}`,
    HOSPITALIZATIONS: '/public/section-c/hospitalizations',
    HOSPITALIZATIONS_BY_SPECIALTY: (specialtyId: string) => `/public/section-c/hospitalizations/${specialtyId}`,
    HOSPITALIZATIONS_SEARCH: '/public/section-c/hospitalizations/search/code',
    APCI: '/public/section-c/apci',
    APCI_BY_ID: (id: string) => `/public/section-c/apci/${id}`,
    APCI_ELIGIBILITY: '/public/section-c/apci/eligibility',
  },
  
  // Section D
  SECTION_D: {
    MEDICATIONS: '/public/section-d/medications',
    MEDICATION_TYPES: '/public/section-d/medications/types',
    MEDICATION_BY_CODE: (code: string) => `/public/section-d/medications/${code}`,
    MEDICATION_SEARCH: '/public/section-d/medications/search',
    MEDICATION_BY_DCI: (dci: string) => `/public/section-d/medications/by-dci/${dci}`,
    MEDICATION_ALTERNATIVES: (code: string) => `/public/section-d/medications/${code}/alternatives`,
    MEDICATION_STATS: '/public/section-d/medications/stats',
    DEVICES: '/public/section-d/devices',
    DEVICE_TYPES: '/public/section-d/devices/types',
    DEVICE_BY_CODE: (code: string) => `/public/section-d/devices/${code}`,
    DEVICE_SEARCH: '/public/section-d/devices/search',
    DEVICE_CATEGORIES: '/public/section-d/devices/categories',
    DEVICE_STATS: '/public/section-d/devices/stats',
    REIMBURSEMENT_INFO: '/public/section-d/reimbursement-info',
  },
  
  // Section E
  SECTION_E: {
    PROVIDERS: '/public/section-e/providers',
    PROVIDER_BY_ID: (id: number) => `/public/section-e/providers/${id}`,
    CLINICS: '/public/section-e/clinics',
    CLINIC_BY_ID: (id: string) => `/public/section-e/clinics/${id}`,
    SERVICES: '/public/section-e/services',
    STATS_GOUVERNORATS: '/public/section-e/stats/gouvernorats',
    BOUNDS: '/public/section-e/bounds',
    CLUSTERS: '/public/section-e/clusters',
  },
  
  // Section F
  SECTION_F: {
    DOCUMENTS: '/public/section-f/',
    DOCUMENT_BY_ID: (id: string) => `/public/section-f/${id}`,
    CATEGORIES: '/public/section-f/categories',
    SEARCH: '/public/section-f/search',
  },
  
  // User
  USER: {
    PROFILE: '/user/profile',
    PROCEDURES: '/user/procedures',
    PROCEDURE_BY_ID: (id: number) => `/user/procedures/${id}`,
    PROCEDURE_CHECKLIST: (id: number) => `/user/procedures/${id}/checklist`,
    PROCEDURE_SUBMIT: (id: number) => `/user/procedures/${id}/submit`,
    PROCEDURE_TYPES: '/user/procedures/types',
    SUGGESTED_PROVIDERS: '/user/suggested-providers',
  },
  
  // Dashboard
  DASHBOARD: {
    SUMMARY: '/dashboard/summary',
  },

  // Submissions
  SUBMISSIONS: {
    CONFIG: '/submissions/config',
    CREATE: '/submissions/',
    UPLOAD: (id: string) => `/submissions/${id}/documents`,
    LIST: '/submissions/',
    DETAIL: (id: string) => `/submissions/${id}`,
  },
} as const;

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'cnam_access_token',
  REFRESH_TOKEN: 'cnam_refresh_token',
  USER: 'cnam_user',
} as const;

export const PROCEDURE_STATUS = {
  DRAFT: 'draft',
  IN_PROGRESS: 'in_progress',
  SUBMITTED: 'submitted',
  COMPLETED: 'completed',
} as const;

export const FILIERE_TYPES = {
  PUBLIC: 'public',
  PRIVATE: 'private',
  REIMBURSEMENT: 'reimbursement',
} as const;

export const GOVERNORATES = [
  'Tunis',
  'Ariana',
  'Ben Arous',
  'Manouba',
  'Nabeul',
  'Zaghouan',
  'Bizerte',
  'Béja',
  'Jendouba',
  'Kef',
  'Siliana',
  'Sousse',
  'Monastir',
  'Mahdia',
  'Sfax',
  'Kairouan',
  'Kasserine',
  'Sidi Bouzid',
  'Gabès',
  'Médenine',
  'Tataouine',
  'Gafsa',
  'Tozeur',
  'Kébili',
] as const;
