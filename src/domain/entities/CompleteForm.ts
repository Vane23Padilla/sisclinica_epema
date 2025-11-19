export interface CompleteForm {
  id: string;
  msp_form_id: string;
  patient_id: string;
  doctor_id: string;
  data: Record<string, any>;
  file_url: string;
}

export interface CreateCompleteFormData {
  msp_form_id: string;
  patient_id: string;
  doctor_id: string;
  data: Record<string, any>;
  file_url: string;
}
