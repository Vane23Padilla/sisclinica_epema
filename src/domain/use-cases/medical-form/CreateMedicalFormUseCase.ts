import type { MedicalForm, CreateMedicalFormData } from "../../entities/MedicalForm"
import type { MedicalFormRepository } from "../../repositories/MedicalFormRepository"
import type { PatientRepository } from "../../repositories/PatientRepository"
import type { DoctorRepository } from "../../repositories/DoctorRepository"

export class CreateMedicalFormUseCase {
  constructor(
    private medicalFormRepository: MedicalFormRepository,
    private patientRepository: PatientRepository,
    private doctorRepository: DoctorRepository,
  ) {}

  async execute(data: CreateMedicalFormData): Promise<MedicalForm> {
    // Validar que el paciente existe
    const patient = await this.patientRepository.findById(data.pacienteId)
    if (!patient) {
      throw new Error("Paciente no encontrado")
    }

    // Validar que el médico existe
    const doctor = await this.doctorRepository.findById(data.medicoId)
    if (!doctor) {
      throw new Error("Médico no encontrado")
    }

    // Validar que el tipo de formulario es apropiado para el tipo de paciente
    if (data.tipo === "general" && patient.tipoPaciente !== "general") {
      throw new Error("Este formulario solo puede ser usado para pacientes generales")
    }

    if (data.tipo === "ocupacional" && patient.tipoPaciente !== "ocupacional") {
      throw new Error("Este formulario solo puede ser usado para pacientes ocupacionales")
    }

    return await this.medicalFormRepository.create(data)
  }
}
