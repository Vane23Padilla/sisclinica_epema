// src/application/services/StatisticsService.ts
import type { Statistics } from "../../domain/entities/Statistics";
import type { GetStatisticsUseCase } from "../../domain/use-cases/statistics/GetStatisticsUseCase";
import type { GetRealTimeUpdatesUseCase } from "../../domain/use-cases/statistics/GetRealTimeUpdatesUseCase";

export class StatisticsService {
  constructor(
    private getStatisticsUseCase: GetStatisticsUseCase,
    private getRealTimeUpdatesUseCase: GetRealTimeUpdatesUseCase
  ) {}

  async getStatistics(tipo?: string, especialidad?: string): Promise<Statistics> {
    return await this.getStatisticsUseCase.execute(tipo, especialidad);
  }

  async getRealTimeUpdates(): Promise<Partial<Statistics>> {
    return await this.getRealTimeUpdatesUseCase.execute();
  }
}
