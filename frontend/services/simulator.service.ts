import apiClient from '@/lib/api/client';

export interface ConsultationSimulationRequest {
  doctor_type: string;
  filiere: string;
}

export interface MedicalActSimulationRequest {
  lettre_cle: string;
  cotation: number;
}

export interface ImagingSimulationRequest {
  code_acte: string;
}

export const simulatorService = {
  simulateConsultation: async (data: ConsultationSimulationRequest) => {
    const response = await apiClient.post('/simulator/consultation', data);
    return response.data;
  },
  simulateMedicalAct: async (data: MedicalActSimulationRequest) => {
    const response = await apiClient.post('/simulator/medical-act', data);
    return response.data;
  },
  simulateImaging: async (data: ImagingSimulationRequest) => {
    const response = await apiClient.post('/simulator/imaging', data);
    return response.data;
  },
  getTypes: async () => {
    const response = await apiClient.get('/simulator/types');
    return response.data;
  }
};
