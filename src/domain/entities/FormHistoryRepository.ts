// src/domain/repositories/FormHistoryRepository.ts
export interface FormHistory {
  id: string;
  formType: string;
  formName: string;
  formCode: string;
  especialidad: string;
  templateUrl?: string;
  activo: boolean;
  createdAt: Date;
  doctorId: string;
  doctorName: string;
  patientId: string;
  patientName: string;
  completionDate: Date;
  data: any;
}

export interface FormHistoryRepository {
  findByDoctorAndPatient(
    doctorId: string,
    patientId: string,
    formCode?: string,
    formType?: string,
  ): Promise<FormHistory[]>;
}
