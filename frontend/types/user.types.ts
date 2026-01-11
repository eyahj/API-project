export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  filiere: 'public' | 'private' | 'reimbursement';
  cin?: string;
  phone_number?: string;
  governorate?: string;
  city?: string;
  address?: string;
  cnam_card_number?: string;
  coverage_type?: string;
  dependents: number;
  elders_at_charge: number;
  disabled_children: number;
  has_pregnant_spouse: boolean;
  plafond_used: number;
  plafond_pending: number;
  plafond_calculated?: number;
  created_at: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  filiere: 'public' | 'private' | 'reimbursement';
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  user: User;
}

export interface PlafondInfo {
  annual_total: number;
  used: number;
  pending: number;
  available: number;
}

export interface ProfileResponse {
  user: User;
  plafond: PlafondInfo;
}

export interface UpdateProfileRequest {
  first_name?: string;
  last_name?: string;
  phone_number?: string;
  cin?: string;
  address?: string;
  city?: string;
  governorate?: string;
  cnam_card_number?: string;
  coverage_type?: string;
  dependents?: number;
  elders_at_charge?: number;
  disabled_children?: number;
  has_pregnant_spouse?: boolean;
}

// Procedure types
export interface Procedure {
  id: number;
  user_id: number;
  procedure_type: 'bs1' | 'ap' | 'apci' | 'affiliation' | 'carte_soin';
  title: string;
  status: 'draft' | 'in_progress' | 'submitted' | 'completed';
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateProcedureRequest {
  procedure_type: 'bs1' | 'ap' | 'apci' | 'affiliation' | 'carte_soin';
  title?: string;
  notes?: string;
}

export interface UpdateProcedureRequest {
  title?: string;
  status?: 'draft' | 'in_progress' | 'submitted' | 'completed';
  notes?: string;
}

export interface ProcedureType {
  id: string;
  name: string;
  description: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  required: boolean;
  completed?: boolean;
}

export interface UserDocument {
  id: string;
  name: string;
  type: string;
  category: 'medical_record' | 'prescription' | 'invoice' | 'identity' | 'other';
  file_url: string;
  upload_date: string;
  size: number;
}

export interface Reimbursement {
  id: string;
  procedure_id?: number;
  request_date: string;
  processed_date?: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected' | 'paid';
  type: string;
  provider_name?: string;
  rejection_reason?: string;
}

export interface Notification {
  id: string;
  type: 'urgent' | 'info' | 'success' | 'warning';
  title: string;
  message: string;
  date: string;
  read: boolean;
  action_link?: string;
  action_label?: string;
}
