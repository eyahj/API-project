import { useQuery } from '@tanstack/react-query';
import { sectionFService } from '@/services/section-f.service';

export function useDocCategories() {
  return useQuery({
    queryKey: ['section-f-categories'],
    queryFn: () => sectionFService.getCategories(),
  });
}

export function useDocuments(category?: string) {
  return useQuery({
    queryKey: ['section-f-documents', category],
    queryFn: () => sectionFService.getDocuments(category),
    enabled: true, // Always load if we're on the page
  });
}

export function useDocumentDetail(id: string | null) {
  return useQuery({
    queryKey: ['section-f-document-detail', id],
    queryFn: () => sectionFService.getDocumentDetails(id!),
    enabled: !!id,
  });
}
