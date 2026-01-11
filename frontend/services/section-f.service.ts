import apiClient from '../lib/api/client';
import { API_ROUTES } from '../lib/utils/constants';
import { DocCategory, DocSummary, DocDetail } from '../types/section-f.types';

export const sectionFService = {
  async getCategories(): Promise<DocCategory[]> {
    const response = await apiClient.get<{ data: DocCategory[] }>(
      API_ROUTES.SECTION_F.CATEGORIES
    );
    return response.data.data;
  },

  async getDocuments(category?: string): Promise<DocSummary[]> {
    const response = await apiClient.get<{ data: DocSummary[] }>(
      API_ROUTES.SECTION_F.DOCUMENTS,
      { params: { category } }
    );
    return response.data.data;
  },

  async getDocumentDetails(id: string): Promise<DocDetail> {
    const response = await apiClient.get<{ data: DocDetail }>(
      API_ROUTES.SECTION_F.DOCUMENT_BY_ID(id)
    );
    return response.data.data;
  }
};
