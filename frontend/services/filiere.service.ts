import apiClient from '../lib/api/client';
import { API_ROUTES } from '../lib/utils/constants';
import type {
  FiliereSummary,
  FiliereDetail,
  FiliereComparison,
  CalculatorScenario,
  CalculatorResult,
  RecommendationAnswers,
  RecommendationResult,
} from '../types/filiere.types';

export const filiereService = {
  async getAllFilieres(): Promise<FiliereSummary[]> {
    const response = await apiClient.get<any>(
      API_ROUTES.SECTION_B.FILIERES
    );
    return response.data.data.filieres;
  },

  async getFiliereById(id: string): Promise<FiliereDetail> {
    const response = await apiClient.get<any>(
      API_ROUTES.SECTION_B.FILIERE_BY_ID(id)
    );
    return response.data.data;
  },

  async compareFilieres(): Promise<FiliereComparison> {
    const response = await apiClient.get<any>(
      API_ROUTES.SECTION_B.COMPARE
    );
    return response.data.data;
  },

  async calculateCosts(scenario: CalculatorScenario): Promise<CalculatorResult> {
    const response = await apiClient.post<any>(
      API_ROUTES.SECTION_B.CALCULATOR,
      { scenario }
    );
    return response.data.data;
  },

  async getRecommendation(answers: RecommendationAnswers): Promise<RecommendationResult> {
    const response = await apiClient.post<any>(
      API_ROUTES.SECTION_B.RECOMMEND,
      { answers }
    );
    return response.data.data;
  },

  async getFiliereRequirements(id: string): Promise<{
    filiere: string;
    requirements: string[];
    steps: string[];
  }> {
    const response = await apiClient.get(
      API_ROUTES.SECTION_B.REQUIREMENTS(id)
    );
    return response.data;
  },
};
