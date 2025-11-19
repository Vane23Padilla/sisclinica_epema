import type { OdontologyStatistics } from "../../entities/OdontologyStatistics";
import type { OdontologyStatisticsRepository } from "../../repositories/OdontologyStatisticsRepository";

export class GetOdontologyStatisticsUseCase {
  constructor(
    private odontologyStatisticsRepository: OdontologyStatisticsRepository
  ) {}

  async execute(doctorId?: string): Promise<OdontologyStatistics> {
    return await this.odontologyStatisticsRepository.getOdontologyStatistics(
      doctorId
    );
  }
}
