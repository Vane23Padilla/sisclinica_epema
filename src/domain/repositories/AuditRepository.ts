// src/domain/ports/AuditRepository.ts
import { AuditLog } from "../entities/AuditLog";

export interface AuditRepository {
  save(auditLog: AuditLog): Promise<void>;
}
