import type { Patient, CreatePatientData } from "../../domain/entities/Patient"
import type { PatientRepository } from "../../domain/repositories/PatientRepository"

export class InMemoryPatientRepository implements PatientRepository {
  private patients: Patient[] = [
    {
      id: "1",
      cedula: "1234567890",
      nombres: "María Elena",
      apellidos: "González Pérez",
      edad: 45,
      genero: "Femenino",
      tipoPaciente: "general",
      ultimaConsulta: "2024-01-15",
      alertas: ["Diabetes Tipo 2", "Hipertensión"],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "2",
      cedula: "0987654321",
      nombres: "Carlos Alberto",
      apellidos: "Rodríguez Silva",
      edad: 32,
      genero: "Masculino",
      tipoPaciente: "ocupacional",
      ultimaConsulta: "2024-01-10",
      alertas: ["Alergia a Penicilina"],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "3",
      cedula: "1122334455",
      nombres: "Ana Sofía",
      apellidos: "Martínez López",
      edad: 28,
      genero: "Femenino",
      tipoPaciente: "general",
      ultimaConsulta: "2024-01-08",
      alertas: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]

  async findAll(): Promise<Patient[]> {
    return [...this.patients]
  }

  async findById(id: string): Promise<Patient | null> {
    return this.patients.find((p) => p.id === id) || null
  }

  async findByCedula(cedula: string): Promise<Patient | null> {
    return this.patients.find((p) => p.cedula === cedula) || null
  }

  async create(data: CreatePatientData): Promise<Patient> {
    const patient: Patient = {
      id: Date.now().toString(),
      ...data,
      ultimaConsulta: "Nunca",
      alertas: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    this.patients.push(patient)
    return patient
  }

  async update(id: string, data: Partial<Patient>): Promise<Patient> {
    const index = this.patients.findIndex((p) => p.id === id)
    if (index === -1) {
      throw new Error("Paciente no encontrado")
    }

    this.patients[index] = {
      ...this.patients[index],
      ...data,
      updatedAt: new Date(),
    }

    return this.patients[index]
  }

  async delete(id: string): Promise<void> {
    const index = this.patients.findIndex((p) => p.id === id)
    if (index === -1) {
      throw new Error("Paciente no encontrado")
    }

    this.patients.splice(index, 1)
  }

  async search(term: string): Promise<Patient[]> {
    const searchTerm = term.toLowerCase()
    return this.patients.filter(
      (patient) =>
        patient.nombres.toLowerCase().includes(searchTerm) ||
        patient.apellidos.toLowerCase().includes(searchTerm) ||
        patient.cedula.includes(searchTerm),
    )
  }
}