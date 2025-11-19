// src/infrastructure/repositories/MySQLAuditRepository.ts
import { AuditRepository } from "@/src/domain/repositories/AuditRepository";
import { AuditLog } from "../../domain/entities/AuditLog";

import { executeQuery } from "@/lib/db";

export class MySQLAuditRepository implements AuditRepository {
  async save(auditLog: AuditLog): Promise<void> {
    await executeQuery(
      `INSERT INTO audit_logs
      (user_id, action, resource_type, resource_id, details, ip_address, user_agent)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        auditLog.userId,
        auditLog.action,
        auditLog.resourceType,
        auditLog.resourceId,
        JSON.stringify(auditLog.details),
        auditLog.ipAddress,
        auditLog.userAgent,
      ]
    );
  }
}
