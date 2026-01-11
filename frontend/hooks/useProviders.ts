import { useQuery } from '@tanstack/react-query';
import { providerService } from '@/services/provider.service';
import { ProviderSearchParams, ClinicSearchParams } from '@/types/provider.types';

export function useProviders(params: ProviderSearchParams = {}) {
  return useQuery({
    queryKey: ['providers', params],
    queryFn: () => providerService.searchProviders(params),
    enabled: !!params,
  });
}

export function useClinics(params: ClinicSearchParams = {}) {
  return useQuery({
    queryKey: ['clinics', params],
    queryFn: () => providerService.searchClinics(params),
    enabled: !!params,
  });
}

export function useGouvernoratStats() {
  return useQuery({
    queryKey: ['gouvernorat-stats'],
    queryFn: providerService.getGouvernoratStats,
  });
}

export function useServicesAndSpecialties() {
  return useQuery({
    queryKey: ['services-and-specialties'],
    queryFn: providerService.getServicesAndSpecialties,
  });
}
