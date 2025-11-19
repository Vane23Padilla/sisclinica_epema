import type { Patient, CreatePatientData } from "../../entities/Patient";
import type { PatientRepository } from "../../repositories/PatientRepository";

export class UpdatePatientUseCase {
  constructor(private patientRepository: PatientRepository) {}

  async execute(id: string, data: CreatePatientData): Promise<Patient> {
    const birthDate = new Date(data.fechaNacimiento);
    const today = new Date();
    const edad = today.getFullYear() - birthDate.getFullYear();

    const patientData = {
      ...data,
      edad,
    };

    return await this.patientRepository.update(id, patientData);
  }
}
