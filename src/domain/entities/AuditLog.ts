// src/domain/entities/AuditLog.ts
export interface AuditLog {
  id?: string;
  userId: string;
  action: string;
  resourceType: string;
  resourceId: string | null;
  details: any;
  ipAddress: string;
  userAgent: string;
  createdAt?: Date;
}
