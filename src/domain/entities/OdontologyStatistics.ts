export interface OdontologyStatistics {
  consultasDelMes: number;
  formulariosCompletados: number;
  pacientesActivos: number;
  tratamientosFrecuentes: TreatmentFrequency[];
  procedimientosRealizados: ProcedureStats[];
  pacientesPorEdad: AgeGroupStats[];
  formulariosMSP: MSPFormStats[];
  crecimientoPacientes?: number;
  crecimientoConsultas: number;
  crecimientoFormularios: number;
}

export interface TreatmentFrequency {
  nombre: string;
  casos: number;
}

export interface ProcedureStats {
  procedimiento: string;
  cantidad: number;
  porcentaje: number;
}

export interface AgeGroupStats {
  grupo: string;
  cantidad: number;
  porcentaje: number;
}

export interface MSPFormStats {
  codigo: string;
  nombre: string;
  completados: number;
  pacientesUnicos: number;
}
