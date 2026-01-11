import apiClient from '../lib/api/client';
import { API_ROUTES } from '../lib/utils/constants';
import type {
  Provider,
  ProviderSearchParams,
  Clinic,
  ClinicSearchParams,
  MapBounds,
  MapCluster,
  GouvernoratStats,
  ServicesAndSpecialties,
} from '../types/provider.types';

export const providerService = {
  async searchProviders(params: ProviderSearchParams = {}): Promise<{
    providers: Provider[];
    total: number;
  }> {
    const response = await apiClient.get(API_ROUTES.SECTION_E.PROVIDERS, { params });
    return response.data.data;
  },

  async getProviderById(id: number): Promise<Provider> {
    const response = await apiClient.get(
      API_ROUTES.SECTION_E.PROVIDER_BY_ID(id)
    );
    return response.data.data;
  },

  async searchClinics(params: ClinicSearchParams = {}): Promise<{
    clinics: Clinic[];
    total: number;
  }> {
    const response = await apiClient.get(API_ROUTES.SECTION_E.CLINICS, { params });
    return response.data.data;
  },

  async getClinicById(id: string): Promise<Clinic> {
    const response = await apiClient.get(
      API_ROUTES.SECTION_E.CLINIC_BY_ID(id)
    );
    return response.data.data;
  },

  async getMapBounds(params?: {
    type?: 'tunisia' | 'clinics' | 'providers' | 'all';
    gouvernorat?: string;
  }): Promise<MapBounds> {
    const response = await apiClient.get<MapBounds>(
      API_ROUTES.SECTION_E.BOUNDS,
      { params }
    );
    return response.data;
  },

  async getClusters(params?: {
    type?: 'clinics' | 'providers' | 'all';
    gouvernorat?: string;
    threshold_km?: number;
  }): Promise<MapCluster[]> {
    const response = await apiClient.get<MapCluster[]>(
      API_ROUTES.SECTION_E.CLUSTERS,
      { params }
    );
    return response.data;
  },

  async getServicesAndSpecialties(): Promise<ServicesAndSpecialties> {
    const response = await apiClient.get<any>(
      API_ROUTES.SECTION_E.SERVICES
    );
    const data = response.data.data;
    return {
      specialties: data.common_specialties,
      categories: data.provider_categories,
      services: data.clinic_services
    };
  },

  async getGouvernoratStats(): Promise<GouvernoratStats[]> {
    const response = await apiClient.get<any>(
      API_ROUTES.SECTION_E.STATS_GOUVERNORATS
    );
    return response.data.data.gouvernorats;
  },
};
