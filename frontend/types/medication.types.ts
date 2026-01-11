// Medication types
export interface Medication {
  CODE_PCT: string;
  NOM_COMMERCIAL: string;
  DCI: string;
  DOSAGE: string;
  FORME: string;
  PRESENTATION: string;
  CLASSE_REMB: string;
  PRIX_PUBLIC_TTC: number;
  TAUX_REMB: number;
  CATEGORIE: 'E' | 'V' | 'I';
  LABORATOIRE?: string;
  galenic_form?: string;
  reference_price?: number;
  ap?: 'O' | 'N';
}

export interface MedicationSearchParams {
  q: string;
  covered_only?: boolean;
  type?: string;
  limit?: number;
}

export interface MedicationListParams {
  page?: number;
  per_page?: number;
  covered_only?: boolean;
  category?: 'E' | 'V' | 'I';
  type?: string;
  min_reimbursement?: number;
}

export interface MedicationStats {
  total_medications: number;
  covered_medications: number;
  coverage_percentage: number;
  price_range: {
    min: number;
    max: number;
    average: number;
  };
  categories: {
    E: number;
    V: number;
    I: number;
  };
}

export interface MedicationAlternative extends Medication {
  price_difference: number;
  savings_percentage: number;
}

// Medical Device types
export interface MedicalDevice {
  code: string;
  name: string;
  category: string;
  type: string;
  age_group?: 'child' | 'adult';
  price?: number;
  reimbursement_rate?: number;
  description?: string;
}

export interface DeviceSearchParams {
  q: string;
  limit?: number;
}

export interface DeviceListParams {
  category?: string;
  type?: string;
  age_group?: 'child' | 'adult';
}

export interface DeviceCategory {
  category: string;
  types: string[];
  count: number;
}

export interface DeviceStats {
  total_devices: number;
  categories: DeviceCategory[];
  age_groups: {
    child: number;
    adult: number;
    unspecified: number;
  };
}

// Reimbursement Info
export interface ReimbursementInfo {
  categories: {
    E: {
      name: string;
      description: string;
      reimbursement_rate: number;
    };
    V: {
      name: string;
      description: string;
      reimbursement_rate: number;
    };
    I: {
      name: string;
      description: string;
      reimbursement_rate: number;
    };
  };
  prior_authorization_codes: string[];
}
