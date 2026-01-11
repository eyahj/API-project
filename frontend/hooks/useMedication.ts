import { useQuery } from '@tanstack/react-query';
import { medicationService } from '@/services/medication.service';
import type { 
  MedicationListParams, 
  MedicationSearchParams,
  DeviceListParams,
  DeviceSearchParams
} from '@/types/medication.types';

export function useMedicationSearch(params: MedicationSearchParams, enabled: boolean = false) {
  return useQuery({
    queryKey: ['medications', 'search', params],
    queryFn: () => medicationService.searchMedications(params),
    enabled: enabled && !!params.q,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useMedications(params: MedicationListParams) {
  return useQuery({
    queryKey: ['medications', 'list', params],
    queryFn: () => medicationService.getMedications(params),
    placeholderData: (previousData) => previousData,
  });
}

export function useMedicationDetails(code: string) {
  return useQuery({
    queryKey: ['medication', code],
    queryFn: () => medicationService.getMedicationByCode(code),
    enabled: !!code,
  });
}

export function useMedicationAlternatives(code: string, params?: { include_original?: boolean; cheaper_only?: boolean }) {
  return useQuery({
    queryKey: ['medication', code, 'alternatives', params],
    queryFn: () => medicationService.getMedicationAlternatives(code, params),
    enabled: !!code,
  });
}

export function useMedicationStats() {
  return useQuery({
    queryKey: ['medications', 'stats'],
    queryFn: () => medicationService.getMedicationStats(),
    staleTime: 1000 * 60 * 60, // 1 hour
  });
}

export function useMedicationTypes() {
  return useQuery({
    queryKey: ['medications', 'types'],
    queryFn: () => medicationService.getMedicationTypes(),
    staleTime: 1000 * 60 * 60, // 1 hour
  });
}

// Medical Devices Hooks
export function useDeviceSearch(params: DeviceSearchParams, enabled: boolean = false) {
  return useQuery({
    queryKey: ['devices', 'search', params],
    queryFn: () => medicationService.searchDevices(params),
    enabled: enabled && !!params.q,
    staleTime: 1000 * 60 * 5,
  });
}

export function useDevices(params: DeviceListParams = {}) {
  return useQuery({
    queryKey: ['devices', 'list', params],
    queryFn: () => medicationService.getDevices(params),
    placeholderData: (previousData) => previousData,
  });
}

export function useDeviceCategories() {
  return useQuery({
    queryKey: ['devices', 'categories'],
    queryFn: () => medicationService.getDeviceCategories(),
    staleTime: 1000 * 60 * 60,
  });
}

export function useDeviceStats() {
  return useQuery({
    queryKey: ['devices', 'stats'],
    queryFn: () => medicationService.getDeviceStats(),
    staleTime: 1000 * 60 * 60,
  });
}

export function useDeviceTypes(category?: string) {
  return useQuery({
    queryKey: ['devices', 'types', category],
    queryFn: () => medicationService.getDeviceTypes(category),
    staleTime: 1000 * 60 * 60,
  });
}
