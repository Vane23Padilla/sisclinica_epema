import {
  CreateAuditLogRequest,
  CreateAuditLogUseCase,
} from "@/src/domain/use-cases/audit/CreateAuditLogUseCase";

export class AuditService {
  constructor(private createAuditLogUseCase: CreateAuditLogUseCase) {}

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
}
