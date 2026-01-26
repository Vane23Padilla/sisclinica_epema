import type { Patient, CreatePatientData } from "../entities/Patient"

export interface PatientRepository {
  findAll(): Promise<Patient[]>;
  findById(id: string): Promise<Patient | null>;
  findByUserId(userId: string): Promise<Patient | null>; // ✅ AGREGAR ESTA LÍNEA
  findByCedula(cedula: string): Promise<Patient | null>;
  findByCedulaWithFormStats(
    cedula: string,
    formCode?: string,
    doctorId?: string // NUEVO PARÁMETRO
  ): Promise<
    | (Patient & {
        totalConsultas: number;
        ultimaConsultaReal: string;
        siguienteNumeroFormulario: number;
        ultimoNumeroFormulario?: string;
      })
    | null
  >;
  search(term: string): Promise<Patient[]>;
  create(data: CreatePatientData): Promise<Patient>;
  update(id: string, data: CreatePatientData): Promise<Patient>;
  delete(id: string): Promise<void>;
}
