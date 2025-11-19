import { MedicalStatistics } from "../entities/MedicalStatistics";


export interface MedicalStatisticsRepository {
  getStatistics(): Promise<MedicalStatistics>;
  getRealTimeUpdates(): Promise<Partial<MedicalStatistics>>;
}
