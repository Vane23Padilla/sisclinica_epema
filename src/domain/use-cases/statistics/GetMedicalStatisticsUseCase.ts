import { MedicalStatistics } from "../../entities/MedicalStatistics";
import { MedicalStatisticsRepository } from "../../repositories/MedicalStatisticsRepository";

export class GetMedicalStatisticsUseCase {
  constructor(private statisticsRepository: MedicalStatisticsRepository) {}

  async execute(): Promise<MedicalStatistics> {
    return await this.statisticsRepository.getStatistics();
  }
}
