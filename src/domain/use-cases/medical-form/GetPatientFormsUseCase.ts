import type { MedicalForm } from "../../entities/MedicalForm"
import type { MedicalFormRepository } from "../../repositories/MedicalFormRepository"

export class GetPatientFormsUseCase {
  constructor(private medicalFormRepository: MedicalFormRepository) {}

  async execute(pacienteId: string): Promise<MedicalForm[]> {
    return await this.medicalFormRepository.findByPacienteId(pacienteId)
  }
}
