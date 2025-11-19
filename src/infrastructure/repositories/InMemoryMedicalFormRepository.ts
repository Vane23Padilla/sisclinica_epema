import type { MedicalForm, CreateMedicalFormData } from "../../domain/entities/MedicalForm"
import type { MedicalFormRepository } from "../../domain/repositories/MedicalFormRepository"

export class InMemoryMedicalFormRepository implements MedicalFormRepository {
  private forms: MedicalForm[] = []

  async findAll(): Promise<MedicalForm[]> {
    return [...this.forms]
  }

  async findById(id: string): Promise<MedicalForm | null> {
    return this.forms.find((f) => f.id === id) || null
  }

  async findByPacienteId(pacienteId: string): Promise<MedicalForm[]> {
    return this.forms.filter((f) => f.pacienteId === pacienteId)
  }

  async findByMedicoId(medicoId: string): Promise<MedicalForm[]> {
    return this.forms.filter((f) => f.medicoId === medicoId)
  }

  async findByTipo(tipo: string): Promise<MedicalForm[]> {
    return this.forms.filter((f) => f.tipo === tipo)
  }

  async create(data: CreateMedicalFormData): Promise<MedicalForm> {
    const now = new Date()
    const form: MedicalForm = {
      id: Date.now().toString(),
      ...data,
      fechaCompletado: now,
      horaCompletado: now.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }),
      fechaUltimaModificacion: now,
      horaUltimaModificacion: now.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }),
      createdAt: now,
      updatedAt: now,
    }

    this.forms.push(form)
    return form
  }

  async update(id: string, data: Partial<MedicalForm>): Promise<MedicalForm> {
    const index = this.forms.findIndex((f) => f.id === id)
    if (index === -1) {
      throw new Error("Formulario no encontrado")
    }

    const now = new Date()
    this.forms[index] = {
      ...this.forms[index],
      ...data,
      fechaUltimaModificacion: now,
      horaUltimaModificacion: now.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }),
      updatedAt: now,
    }

    return this.forms[index]
  }

  async delete(id: string): Promise<void> {
    const index = this.forms.findIndex((f) => f.id === id)
    if (index === -1) {
      throw new Error("Formulario no encontrado")
    }

    this.forms.splice(index, 1)
  }
}