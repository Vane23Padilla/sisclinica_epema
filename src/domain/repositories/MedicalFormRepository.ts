import type { MedicalForm, CreateMedicalFormData } from "../entities/MedicalForm"

export interface MedicalFormRepository {
  findAll(): Promise<MedicalForm[]>
  findById(id: string): Promise<MedicalForm | null>
  findByPacienteId(pacienteId: string): Promise<MedicalForm[]>
  findByMedicoId(medicoId: string): Promise<MedicalForm[]>
  findByTipo(tipo: string): Promise<MedicalForm[]>
  create(data: CreateMedicalFormData): Promise<MedicalForm>
  update(id: string, data: Partial<MedicalForm>): Promise<MedicalForm>
  delete(id: string): Promise<void>
}
