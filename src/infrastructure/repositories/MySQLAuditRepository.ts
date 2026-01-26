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

  async findRecent(limit: number): Promise<AuditLog[]> {
    const safeLimit = Math.min(limit, 50);

    // ✅ CORREGIDO: users en lugar de usuarios
    const rows = await executeQuery(
      `SELECT 
        al.id,
        al.user_id as userId,
        al.action,
        al.resource_type as resourceType,
        al.resource_id as resourceId,
        al.details,
        al.ip_address as ipAddress,
        al.user_agent as userAgent,
        al.created_at as createdAt,
        CONCAT(u.nombres, ' ', u.apellidos) as userName,
        u.tipo as userRole
      FROM audit_logs al
      LEFT JOIN users u ON al.user_id = u.id
      ORDER BY al.created_at DESC
      LIMIT ${safeLimit}`,
      []
    );

    return (rows as any[]).map((row) => ({
      id: row.id,
      userId: row.userId,
      action: row.action,
      resourceType: row.resourceType,
      resourceId: row.resourceId,
      details:
        typeof row.details === "string" ? JSON.parse(row.details) : row.details,
      ipAddress: row.ipAddress,
      userAgent: row.userAgent,
      createdAt: row.createdAt,
      userName: row.userName || "Usuario Desconocido",
      userRole: row.userRole || "desconocido",
    }));
  }
}



