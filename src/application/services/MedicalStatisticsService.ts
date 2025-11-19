import { MedicalStatistics } from "@/src/domain/entities/MedicalStatistics";
import { GetMedicalStatisticsUseCase } from "@/src/domain/use-cases/statistics/GetMedicalStatisticsUseCase";

export class MedicalStatisticsService {
  constructor(
    private getStatisticsUseCase: GetMedicalStatisticsUseCase
  ) {}

  async getStatistics(): Promise<MedicalStatistics> {
    return await this.getStatisticsUseCase.execute();
  }

}
