import type {
  OdontologyStatistics,
  TreatmentFrequency,
  ProcedureStats,
  AgeGroupStats,
  MSPFormStats,
} from "../entities/OdontologyStatistics";

export interface OdontologyStatisticsRepository {
  getOdontologyStatistics(doctorId?: string): Promise<OdontologyStatistics>;
  getMonthlyConsultations(doctorId?: string): Promise<number>;
  getCompletedForms(doctorId?: string): Promise<number>;
  getActivePatients(doctorId?: string): Promise<number>;
  getFrequentTreatments(doctorId?: string): Promise<TreatmentFrequency[]>;
  getProceduresStats(doctorId?: string): Promise<ProcedureStats[]>;
  getAgeGroupStats(doctorId?: string): Promise<AgeGroupStats[]>;
  getMSPFormsStats(doctorId?: string): Promise<MSPFormStats[]>;
  getPatientGrowthPercentage(doctorId?: string): Promise<number | null>;
}
