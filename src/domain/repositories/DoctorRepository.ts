import type { Doctor, CreateDoctorData } from "../entities/Doctor"

export interface DoctorRepository {
  findAll(): Promise<Doctor[]>
  findById(id: string): Promise<Doctor | null>
  findByCedula(cedula: string): Promise<Doctor | null>
  findByEspecialidad(especialidad: string): Promise<Doctor[]>
  create(data: CreateDoctorData): Promise<Doctor>
  update(id: string, data: Partial<Doctor>): Promise<Doctor>
  delete(id: string): Promise<void>
}
