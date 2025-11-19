// src/domain/entities/Statistics.ts
export interface DiagnosticFrequency {
  nombre: string;
  casos: number;
}

export interface TreatmentFrequency {
  nombre: string;
  casos: number;
}

export interface EspecialidadStats {
  nombre: string;
  medicos: number;
  consultas: number;
}

export interface FrequentGender{
  genero:string,
  casos:number
}

export interface MedicalStatistics {
  totalMedicos: number;
  medicosActivos: number;
  totalPacientes: number;
  pacientesActivos: number;
  consultasDelMes: number;
  formulariosCompletados: number;
  diagnosticosFrecuentes: DiagnosticFrequency[];
  tratamientosFrecuentes: TreatmentFrequency[];
  especialidades: EspecialidadStats[];
  crecimientoPacientes?: number;
  crecimientoConsultas: number;
  crecimientoFormularios: number;
  generosFrecuencia: FrequentGender;
}
