import apiClient from '../lib/api/client';
import { API_ROUTES } from '../lib/utils/constants';
import { 
  ServiceOverview, 
  Consultation, 
  Hospitalization, 
  APCIDisease, 
  MedicalAct 
} from '../types/section-c.types';

export const sectionCService = {
  async getOverview(): Promise<ServiceOverview> {
    const response = await apiClient.get<{ data: ServiceOverview }>(
      API_ROUTES.SECTION_C.SERVICES
    );
    return response.data.data;
  },

  async getConsultations(): Promise<Consultation[]> {
    const response = await apiClient.get<any>(
      API_ROUTES.SECTION_C.CONSULTATIONS
    );
    // Backend now returns the full JSON object, services are in .services
    const data = response.data.data;
    const rawServices = data.services || (Array.isArray(data) ? data : []);
    
    return rawServices.map((s: any) => {
      return {
        id: s.id,
        code: s.code || s.id,
        name: s.name,
        name_ar: s.name_ar,
        professional_type: s.professional_type || (s.id.includes('dentiste') ? 'Dentiste' : 'Médecin'),
        tarif_conventionnel: s.tarif_conventionnel || 'Selon convention',
        filiere_access: s.filiere_access || ['Prise en charge conventionnée'],
        description: s.simple_explanation || (s.reimbursement?.private_remb?.rate ? `Remboursement: ${s.reimbursement.private_remb.rate}` : ''),
        coverage_rate: s.reimbursement?.private_remb?.rate ? parseInt(s.reimbursement.private_remb.rate) : 80,
        reimbursement: s.reimbursement
      };
    });
  },

  async getHospitalizations(): Promise<Hospitalization[]> {
    const response = await apiClient.get<any>(
      API_ROUTES.SECTION_C.HOSPITALIZATIONS
    );
    const data = response.data.data;
    const specialties = data.specialties || [];
    const flatActs: Hospitalization[] = [];
    
    specialties.forEach((spec: any) => {
      const acts = spec.acts || [];
      acts.forEach((act: any) => {
        flatActs.push({
          code: act.code,
          name: act.official_name || act.name,
          name_ar: act.name_ar,
          specialty: spec.name,
          coverage_details: act.coverage?.ticket_moderateur || act.simple_explanation || act.coverage?.note || 'Prise en charge conventionnée',
          prise_en_charge: act.coverage?.status || act.prise_en_charge || 'conventionnée',
          prior_approval: act.prior_approval
        });
      });
    });
    
    return flatActs;
  },

  async getMedicalActs(): Promise<MedicalAct[]> {
    const response = await apiClient.get<any>(
      API_ROUTES.SECTION_C.MEDICAL_ACTS
    );
    const rawActs = response.data.data || [];
    
    return rawActs.map((act: any) => ({
      code: act.code,
      name: act.official_name || act.name,
      name_ar: act.name_ar,
      category: act.category,
      category_name: act.category_name,
      requires_prior_approval: act.coverage?.prior_approval || (act.prise_en_charge && act.prise_en_charge.includes('Accord Préalable') && !act.prise_en_charge.includes('Sans')) || false,
      tarif: act.coeff ? `Coeff: ${act.coeff}` : (act.coverage?.tarif_conventionnel || '-'),
      coverage_details: act.simple_explanation || act.description || act.coverage?.note || '',
      prise_en_charge: act.prise_en_charge
    }));
  },

  async getAPCIList(): Promise<APCIDisease[]> {
    const response = await apiClient.get<any>(
      API_ROUTES.SECTION_C.APCI
    );
    // Backend now returns the full JSON object, services are in .services
    const data = response.data.data;
    const items = data.services || (Array.isArray(data) ? data : []);
    
    return items.map((i: any) => ({
      id: i.id,
      code: i.code || 'APCI',
      name_fr: i.name,
      name_ar: i.name_ar,
      category: i.category,
      icon: i.icon,
      description: i.simple_explanation || i.coverage?.note || 'Prise en charge intégrale par la CNAM.',
      coverage_rate: i.coverage?.coverage_rate || 100,
      requirements: i.process?.steps ? i.process.steps.map((s: any) => s.title) : ['Accord préalable requis'],
      what_is_covered: i.what_is_covered
    }));
  }
};
