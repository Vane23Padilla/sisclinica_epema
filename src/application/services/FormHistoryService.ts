// src/application/services/FormHistoryService.ts
import { FormHistory } from "@/src/domain/entities/FormHistoryRepository";
import type { GetFormHistoryUseCase } from "../../domain/use-cases/history/GetFormHistoryUseCase";

export class FormHistoryService {
  constructor(private getFormHistoryUseCase: GetFormHistoryUseCase) {}

  async getFormHistory(
    doctorId: string,
    patientId: string,
    formCode?: string,
    formType?: string
  ): Promise<FormHistory[]> {
    return await this.getFormHistoryUseCase.execute(
      doctorId,
      patientId,
      formCode,
      formType
    );
  }
}
