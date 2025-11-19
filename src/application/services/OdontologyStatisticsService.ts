import type { OdontologyStatistics } from "../../domain/entities/OdontologyStatistics";
import type { GetOdontologyStatisticsUseCase } from "../../domain/use-cases/statistics/GetOdontologyStatisticsUseCase";

export class OdontologyStatisticsService {
  constructor(
    private getOdontologyStatisticsUseCase: GetOdontologyStatisticsUseCase
  ) {}

  async getOdontologyStatistics(
    doctorId?: string
  ): Promise<OdontologyStatistics> {
    return await this.getOdontologyStatisticsUseCase.execute(doctorId);
  }
}
