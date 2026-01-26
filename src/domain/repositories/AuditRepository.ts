import { AuditLog } from "../entities/AuditLog";

export interface AuditRepository {
  save(auditLog: AuditLog): Promise<void>;
  findRecent(limit: number): Promise<AuditLog[]>; 
}