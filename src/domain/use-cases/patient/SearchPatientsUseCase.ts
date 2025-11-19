import type { Patient } from "../../entities/Patient"
import type { PatientRepository } from "../../repositories/PatientRepository"

export class SearchPatientsUseCase {
  constructor(private patientRepository: PatientRepository) {}

  async execute(searchTerm: string): Promise<Patient[]> {
    if (!searchTerm.trim()) {
      return await this.patientRepository.findAll()
    }

    return await this.patientRepository.search(searchTerm)
  }
}
