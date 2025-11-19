// src/domain/use-cases/statistics/GetStatisticsUseCase.ts
import type { Statistics } from "../../entities/Statistics";
import type { StatisticsRepository } from "../../repositories/StatisticsRepository";

export class GetStatisticsUseCase {
  constructor(private statisticsRepository: StatisticsRepository) {}

  async execute(tipo?: string, especialidad?: string): Promise<Statistics> {
    return await this.statisticsRepository.getStatistics(tipo, especialidad);
  }
}
