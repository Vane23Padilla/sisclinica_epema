// src/domain/entities/Statistics.ts
export interface Statistics {
  totalMedicos: number;
  totalPacientes: number;
  consultasDelMes: number;
  formulariosCompletados: number;
  medicosActivos: number;
  pacientesActivos: number;
  /**************NO ESTA IMPLEMENTADO************************ */
  diagnosticosFrecuentes: DiagnosticFrequency[];
  tratamientosFrecuentes: TreatmentFrequency[];
  /************************************** */
  especialidades: EspecialidadStats[];
  crecimientoPacientes?: number;
  /************************************** */
  alertasFrecuentes: AlertFrequency[];
  pacientesPorEdad: FrequentPatientAge[];
  pacientesConAlertas: PatientAlertsFrequency[];
  formulariosCompletadosFrecuentes: FrequentCompletedForms[];
  consultasGrowthPercentage: ConsultasGrowthPercentage;
  generosFrecuencia: FrequentGender;
}

export interface ConsultasGrowthPercentage {
  porcentaje: number;
  actual: number;
  anterior: number;
}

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
//********** ALERTAS FRECUENTES **********//
export interface AlertFrequency {
  nombre: string;
  casos: number;
}

export interface PatientAlertsFrequency {
  paciente_nombre: string;
  alertas: AlertFrequency[];
}



//********** PACIENTES POR EDAD ***********/
export interface FrequentPatientAge{
  edad: string;
  casos: number;
}

export interface FrequentCompletedForms{
  formulario: string;
  casos: number;
}

/************************************************ */

export interface FrequentGender{
  genero:string,
  casos:number
}
