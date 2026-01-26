import {
  CreateAuditLogRequest,
  CreateAuditLogUseCase,
} from "@/src/domain/use-cases/audit/CreateAuditLogUseCase";
import { GetRecentAuditLogsUseCase } from "@/src/domain/use-cases/audit/GetRecentAuditLogsUseCase"; 
import { AuditLog } from "@/src/domain/entities/AuditLog"; 

export class AuditService {
  constructor(
    private createAuditLogUseCase: CreateAuditLogUseCase,
    private getRecentAuditLogsUseCase: GetRecentAuditLogsUseCase 
  ) {}

  async logAction(request: CreateAuditLogRequest): Promise<void> {
    await this.createAuditLogUseCase.execute(request);
  }

  async logUserAction(
    userId: string,
    action: string,
    details: any
  ): Promise<void> {
    await this.createAuditLogUseCase.execute({
      userId,
      userCedula: "",
      userTipo: "",
      url: "/api/audit/custom",
      method: "POST",
      ip: "unknown",
      userAgent: "system",
      requestData: details,
      deviceName: "system",
    });
  }

  async getRecentLogs(limit: number = 10): Promise<AuditLog[]> {
    return await this.getRecentAuditLogsUseCase.execute(limit);
  }
}


