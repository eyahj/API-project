export interface ServiceOverview {
  apci: {
    description: string;
    total_diseases: number;
  };
  consultations: {
    description: string;
    total_services: number;
  };
  hospitalizations: {
    description: string;
    total_acts: number;
  };
  medical_acts: {
    description: string;
    total_acts: string | number;
  };
}

export interface Consultation {
  id: string;
  code: string;
  name: string;
  name_ar?: string;
  professional_type: string;
  tarif_conventionnel: string | number;
  filiere_access: string[] | Record<string, string>;
  coverage_rate: number;
  description: string;
  reimbursement?: {
    public: { ticket: string; cnam_covers: string };
    private_remb: { rate: string; cnam_pays: number; user_pays: number };
  };
}

export interface Hospitalization {
  code: string;
  name: string;
  name_ar?: string;
  specialty: string;
  coverage_details: string;
  prise_en_charge?: string;
  prior_approval?: boolean;
}

export interface APCIDisease {
  id: string;
  code: string;
  name_fr: string;
  name_ar: string;
  category?: string;
  icon?: string;
  description: string;
  coverage_rate: number;
  requirements: string[];
  what_is_covered?: Record<string, {
    covered: boolean;
    rate: number;
    examples?: string[];
    note?: string;
  }>;
}

export interface MedicalAct {
  code: string;
  name: string;
  name_ar?: string;
  category: string;
  category_name: string;
  key?: string;
  tarif?: string | number;
  coverage_details?: string;
  requires_prior_approval: boolean;
  prise_en_charge?: string;
}
