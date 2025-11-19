import type { Patient } from "../../entities/Patient"
import type { PatientRepository } from "../../repositories/PatientRepository"

export class GetPatientsUseCase {
  constructor(private patientRepository: PatientRepository) {}

  async execute(): Promise<Patient[]> {
    return await this.patientRepository.findAll()
  }
}
