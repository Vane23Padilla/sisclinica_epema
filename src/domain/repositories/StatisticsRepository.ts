// src/domain/repositories/StatisticsRepository.ts
import type {
  Statistics,
  DiagnosticFrequency,
  TreatmentFrequency,
  EspecialidadStats,
  FrequentCompletedForms,
  FrequentPatientAge,
  PatientAlertsFrequency,
  AlertFrequency,
  ConsultasGrowthPercentage,
  FrequentGender,
} from "../entities/Statistics";

export interface StatisticsRepository {
  getStatistics(tipo?: string, especialidad?: string): Promise<Statistics>;
  getTotalDoctors(tipo?: string, especialidad?: string): Promise<number>;
  getActiveDoctors(tipo?: string, especialidad?: string): Promise<number>;
  getTotalPatients(tipo?: string, especialidad?: string): Promise<number>;
  getActivePatients(tipo?: string, especialidad?: string): Promise<number>;
  getMonthlyConsultations(tipo?: string, especialidad?: string): Promise<number>;
  getCompletedForms(tipo?: string, especialidad?: string): Promise<number>;
  getFrequentDiagnostics(tipo?: string, especialidad?: string): Promise<DiagnosticFrequency[]>;
  getFrequentTreatments(tipo?: string, especialidad?: string): Promise<TreatmentFrequency[]>;
  getSpecialtiesDistribution(tipo?: string, especialidad?: string): Promise<EspecialidadStats[]>;
  getPatientGrowthPercentage(tipo?: string, especialidad?: string): Promise<ConsultasGrowthPercentage | null>;
  /***************************************************+ */
  getFrequentAlerts(tipo?: string, especialidad?: string): Promise<AlertFrequency[]>;
  getFrequentPatientAge(tipo?: string, especialidad?: string): Promise<FrequentPatientAge[]>;
  getFrequentPatientAlerts(tipo?: string, especialidad?: string): Promise<PatientAlertsFrequency[]>;
  getFrequentCompletedForms(tipo?: string, especialidad?: string): Promise<FrequentCompletedForms[]>;
  /******************************************************** */
  getFrequentGender(tipo?:string, especialidad?:string):Promise<FrequentGender[]>;
}
