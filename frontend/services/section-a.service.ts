import apiClient from '../lib/api/client';
import { API_ROUTES } from '../lib/utils/constants';
import { SectionAOverview } from '../types/section-a.types';

export const sectionAService = {
  async getOverview(): Promise<SectionAOverview> {
    const response = await apiClient.get<{ data: SectionAOverview }>(
      API_ROUTES.SECTION_A.OVERVIEW
    );
    return response.data.data;
  },
};
