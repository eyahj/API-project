import apiClient from '../lib/api/client';
import { API_ROUTES } from '../lib/utils/constants';
import type {
  User,
  ProfileResponse,
  UpdateProfileRequest,
  Procedure,
  CreateProcedureRequest,
  UpdateProcedureRequest,
  ProcedureType,
  ProcedureChecklist,
} from '../types/user.types';
import type { Provider } from '../types/provider.types';

export const userService = {
  async getProfile(): Promise<ProfileResponse> {
    const response = await apiClient.get<{ data: ProfileResponse }>(
      API_ROUTES.USER.PROFILE
    );
    return response.data.data;
  },

  async updateProfile(data: UpdateProfileRequest): Promise<User> {
    const response = await apiClient.put<{ data: { user: User } }>(
      API_ROUTES.USER.PROFILE,
      data
    );
    return response.data.data.user;
  },

  async getProcedures(status?: string): Promise<Procedure[]> {
    const params = status ? { status } : {};
    const response = await apiClient.get<Procedure[]>(
      API_ROUTES.USER.PROCEDURES,
      { params }
    );
    return response.data;
  },

  async getProcedureById(id: number): Promise<Procedure> {
    const response = await apiClient.get<Procedure>(
      API_ROUTES.USER.PROCEDURE_BY_ID(id)
    );
    return response.data;
  },

  async createProcedure(data: CreateProcedureRequest): Promise<Procedure> {
    const response = await apiClient.post<Procedure>(
      API_ROUTES.USER.PROCEDURES,
      data
    );
    return response.data;
  },

  async updateProcedure(id: number, data: UpdateProcedureRequest): Promise<Procedure> {
    const response = await apiClient.put<Procedure>(
      API_ROUTES.USER.PROCEDURE_BY_ID(id),
      data
    );
    return response.data;
  },

  async deleteProcedure(id: number): Promise<void> {
    await apiClient.delete(API_ROUTES.USER.PROCEDURE_BY_ID(id));
  },

  async getProcedureChecklist(id: number): Promise<ProcedureChecklist> {
    const response = await apiClient.get<ProcedureChecklist>(
      API_ROUTES.USER.PROCEDURE_CHECKLIST(id)
    );
    return response.data;
  },

  async submitProcedure(id: number): Promise<{
    message: string;
    procedure: Procedure;
  }> {
    const response = await apiClient.post(
      API_ROUTES.USER.PROCEDURE_SUBMIT(id)
    );
    return response.data;
  },

  async getProcedureTypes(): Promise<ProcedureType[]> {
    const response = await apiClient.get<ProcedureType[]>(
      API_ROUTES.USER.PROCEDURE_TYPES
    );
    return response.data;
  },

  async getSuggestedProviders(limit: number = 10): Promise<Provider[]> {
    const response = await apiClient.get<Provider[]>(
      API_ROUTES.USER.SUGGESTED_PROVIDERS,
      { params: { limit } }
    );
    return response.data;
  },
};
