import type { Patient, CreatePatientData } from "../../entities/Patient"
import type { PatientRepository } from "../../repositories/PatientRepository"

export class CreatePatientUseCase {
  constructor(private patientRepository: PatientRepository) {}

  async execute(data: CreatePatientData): Promise<Patient> {
    // Validar que no exista un paciente con la misma cédula
    const existingPatient = await this.patientRepository.findByCedula(data.cedula)
    if (existingPatient) {
      throw new Error("Ya existe un paciente con esta cédula")
    }

    // Validar formato de cédula (10 dígitos)
    if (!/^\d{10}$/.test(data.cedula)) {
      throw new Error("La cédula debe tener 10 dígitos")
    }

    // Calcular edad basada en fecha de nacimiento
    const birthDate = new Date(data.fechaNacimiento)
    const today = new Date()
    const edad = today.getFullYear() - birthDate.getFullYear()

    const patientData = {
      ...data,
      edad,
    }

    return await this.patientRepository.create(patientData)
  }
}
