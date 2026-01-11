import apiClient from '../lib/api/client';
import { API_ROUTES } from '../lib/utils/constants';
import type {
  Medication,
  MedicationSearchParams,
  MedicationListParams,
  MedicationStats,
  MedicationAlternative,
  MedicalDevice,
  DeviceSearchParams,
  DeviceListParams,
  DeviceCategory,
  DeviceStats,
  ReimbursementInfo,
} from '../types/medication.types';

export const medicationService = {
  async searchMedications(params: MedicationSearchParams): Promise<Medication[]> {
    const response = await apiClient.get<any>(
      API_ROUTES.SECTION_D.MEDICATION_SEARCH,
      { params }
    );
    return response.data.data.results || [];
  },

  async getMedicationTypes(): Promise<string[]> {
    const response = await apiClient.get<any>(API_ROUTES.SECTION_D.MEDICATION_TYPES);
    return response.data.data || [];
  },

  async getMedications(params: MedicationListParams = {}): Promise<{
    medications: Medication[];
    total: number;
    page: number;
    per_page: number;
  }> {
    const response = await apiClient.get<any>(API_ROUTES.SECTION_D.MEDICATIONS, { params });
    return response.data.data;
  },

  async getMedicationByCode(code: string): Promise<Medication> {
    const response = await apiClient.get<any>(
      API_ROUTES.SECTION_D.MEDICATION_BY_CODE(code)
    );
    return response.data.data;
  },

  async getMedicationsByDCI(dci: string, params?: {
    sort_by?: 'price' | 'name';
    covered_only?: boolean;
  }): Promise<Medication[]> {
    const response = await apiClient.get<any>(
      API_ROUTES.SECTION_D.MEDICATION_BY_DCI(dci),
      { params }
    );
    return response.data.data.medications || [];
  },

  async getMedicationAlternatives(code: string, params?: {
    include_original?: boolean;
    cheaper_only?: boolean;
  }): Promise<MedicationAlternative[]> {
    const response = await apiClient.get<any>(
      API_ROUTES.SECTION_D.MEDICATION_ALTERNATIVES(code),
      { params }
    );
    return response.data.data.alternatives || [];
  },

  async getMedicationStats(): Promise<MedicationStats> {
    const response = await apiClient.get<any>(
      API_ROUTES.SECTION_D.MEDICATION_STATS
    );
    return response.data.data;
  },

  async searchDevices(params: DeviceSearchParams): Promise<MedicalDevice[]> {
    const response = await apiClient.get<any>(
      API_ROUTES.SECTION_D.DEVICE_SEARCH,
      { params }
    );
    return response.data.data.results || [];
  },

  async getDevices(params: DeviceListParams = {}): Promise<MedicalDevice[]> {
    const response = await apiClient.get<any>(
      API_ROUTES.SECTION_D.DEVICES,
      { params }
    );
    return response.data.data.devices || [];
  },

  async getDeviceByCode(code: string): Promise<MedicalDevice> {
    const response = await apiClient.get<any>(
      API_ROUTES.SECTION_D.DEVICE_BY_CODE(code)
    );
    return response.data.data;
  },

  async getDeviceCategories(): Promise<DeviceCategory[]> {
    const response = await apiClient.get<any>(
      API_ROUTES.SECTION_D.DEVICE_CATEGORIES
    );
    // Backend returns { main_categories: { name: count } }
    const categoriesMap = response.data.data.main_categories || {};
    return Object.entries(categoriesMap).map(([category, count]) => ({
      category,
      types: [],
      count: count as number
    }));
  },

  async getDeviceStats(): Promise<DeviceStats> {
    const response = await apiClient.get<any>(
      API_ROUTES.SECTION_D.DEVICE_STATS
    );
    return response.data.data;
  },

  async getDeviceTypes(category?: string): Promise<string[]> {
    const response = await apiClient.get<any>(
      API_ROUTES.SECTION_D.DEVICE_TYPES,
      { params: { category } }
    );
    return response.data.data || [];
  },

  async getReimbursementInfo(): Promise<ReimbursementInfo> {
    const response = await apiClient.get<any>(
      API_ROUTES.SECTION_D.REIMBURSEMENT_INFO
    );
    return response.data.data;
  },
};
