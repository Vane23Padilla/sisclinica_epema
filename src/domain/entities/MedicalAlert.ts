export interface MedicalAlert {
  id: string;
  patient_id: string;
  tipo: string;
  descripcion: string;
  activa: boolean;
}

export interface CreateMedicalAlertData {
  patient_id: string;
  tipo: string;
  descripcion: string;
  activa: boolean;
}
