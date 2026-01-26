// src/domain/use-cases/audit/GetRecentAuditLogsUseCase.ts
import { AuditLog } from "../../entities/AuditLog";
import { AuditRepository } from "../../repositories/AuditRepository";

export class GetRecentAuditLogsUseCase {
  constructor(private auditRepository: AuditRepository) {}

  async execute(limit: number = 10): Promise<AuditLog[]> {
    const logs = await this.auditRepository.findRecent(limit);
    return logs;
  }
}


