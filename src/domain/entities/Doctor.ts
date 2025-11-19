export interface Doctor {
  id: string
  cedula: string
  nombres: string
  apellidos: string
  especialidad: "Medicina General" | "Odontología"
  email: string
  telefono?: string
  activo: boolean
  createdAt: Date
  updatedAt: Date
}

export interface CreateDoctorData {
  cedula: string
  nombres: string
  apellidos: string
  especialidad: "Medicina General" | "Odontología"
  email: string
  telefono?: string
}
