// src/domain/use-cases/statistics/GetRealTimeUpdatesUseCase.ts
import type { Statistics } from "../../entities/Statistics";
import type { StatisticsRepository } from "../../repositories/StatisticsRepository";

export class GetRealTimeUpdatesUseCase {
  constructor(private statisticsRepository: StatisticsRepository) {}

  async execute(): Promise<Partial<Statistics>> {
    try {
      const [totalPacientes, consultasDelMes, formulariosCompletados] =
        await Promise.all([
          this.statisticsRepository.getTotalPatients(),
          this.statisticsRepository.getMonthlyConsultations(),
          this.statisticsRepository.getCompletedForms(),
        ]);

      return {
        totalPacientes,
        consultasDelMes,
        formulariosCompletados,
      };
    } catch (error) {
      console.error("Error in GetRealTimeUpdatesUseCase:", error);
      throw new Error("Failed to get real-time updates");
    }
  }
}
