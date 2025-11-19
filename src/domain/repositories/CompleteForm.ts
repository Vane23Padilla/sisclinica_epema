import { CompleteForm, CreateCompleteFormData } from "../entities/CompleteForm";

export interface CompleteFormRepository {
  findAll(): Promise<CompleteForm[]>;
  findById(id: string): Promise<CompleteForm | null>;
  create(data: CreateCompleteFormData): Promise<CompleteForm>;
  update(id: string, data: Partial<CompleteForm>): Promise<CompleteForm>;
  delete(id: string): Promise<void>;
  findByDoctorIdPatientIdMspFormId(
    doctorId: string,
    patientId: string,
    mspFormId: string
  ): Promise<CompleteForm | null>;
}
