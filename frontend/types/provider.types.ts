// Provider types
export interface Provider {
  id: number;
  nom: string;
  prenom: string;
  name: string; // Combined name
  nameAr?: string;
  adresse: string;
  fullAddress?: string;
  code_postal?: number;
  localite: string;
  gouvernorat: string;
  specialite: string;
  subCategory?: string;
  servicesList?: string[];
  conventionne: string; // 'O' or 'N'
  categorie_prestataire: string;
  apc: string;
  latitude?: number;
  longitude?: number;
  distance?: number;
  geo?: {
    lat: number;
    lng: number;
  };
}

export interface ProviderSearchParams {
  gouvernorat?: string;
  specialite?: string;
  categorie?: string;
  localite?: string;
  conventionne_only?: boolean;
  apc_capable?: boolean;
  search?: string;
  near_lat?: number;
  near_lng?: number;
  radius_km?: number;
  limit?: number;
  offset?: number;
}

// Clinic types
export interface Clinic {
  id: string;
  name: string;
  nameAr?: string;
  gouvernorat: string;
  type: string;
  services: string[];
  latitude?: number;
  longitude?: number;
  distance?: number;
  geo: {
    lat: number;
    lng: number;
  };
}

export interface ClinicSearchParams {
  gouvernorat?: string;
  services?: string;
  search?: string;
  near_lat?: number;
  near_lng?: number;
  radius_km?: number;
  limit?: number;
  offset?: number;
}

export interface ClinicSearchParams {
  gouvernorat?: string;
  services?: string;
  search?: string;
  near_lat?: number;
  near_lng?: number;
  radius_km?: number;
  limit?: number;
  offset?: number;
}

// Map types
export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
  center: {
    lat: number;
    lng: number;
  };
}

export interface MapCluster {
  type: 'cluster' | 'individual';
  latitude: number;
  longitude: number;
  count?: number;
  entities?: (Provider | Clinic)[];
  entity?: Provider | Clinic;
}

export interface GouvernoratStats {
  gouvernorat: string;
  clinics_count: number;
  providers_count: number;
  total: number;
}

export interface ServicesAndSpecialties {
  specialties: string[];
  categories: string[];
  services: string[];
}
