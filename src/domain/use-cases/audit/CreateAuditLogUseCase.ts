// src/domain/use-cases/audit/CreateAuditLogUseCase.ts
import { AuditLog } from "../../entities/AuditLog";
import { AuditRepository } from "../../repositories/AuditRepository";


export interface CreateAuditLogRequest {
  userId: string;
  userCedula: string;
  userTipo: string;
  url: string;
  method: string;
  ip: string;
  userAgent: string;
  requestData: any;
  deviceName?: string;
}

export class CreateAuditLogUseCase {
  constructor(private auditRepository: AuditRepository) {}

  async execute(request: CreateAuditLogRequest): Promise<void> {
    const auditLog = this.createAuditLogFromRequest(request);
    await this.auditRepository.save(auditLog);
  }

  private createAuditLogFromRequest(request: CreateAuditLogRequest): AuditLog {
    const { resourceType, resourceId, action } = this.parseUrlAndMethod(
      request.url,
      request.method
    );

    return {
      userId: request.userId,
      action,
      resourceType,
      resourceId,
      details: {
        usuario: {
          cedula: request.userCedula,
          tipo: request.userTipo,
          id: request.userId,
        },
        solicitud: {
          endpoint: request.url,
          metodo: request.method,
          timestamp: new Date().toISOString(),
          ip: request.ip,
        },
        datos: request.requestData,
        cliente: {
          user_agent: request.userAgent,
          device_name: request.deviceName || "unknown",
          timestamp_auditoria: new Date().toISOString(),
        },
      },
      ipAddress: request.ip || "unknown",
      userAgent: request.userAgent || "unknown",
    };
  }

  private parseUrlAndMethod(
    url: string,
    method: string
  ): {
    resourceType: string;
    resourceId: string | null;
    action: string;
  } {
    const ENDPOINT_TO_RESOURCE: { [key: string]: string } = {
      doctors: "Médico",
      patients: "Paciente",
      "medical-forms": "Formulario Médico",
      "medical-records": "Registro Médico",
      "msp-forms": "Formulario MSP",
      "completed-forms": "Formulario Completado",
      statistics: "Estadística",
      users: "Usuario",
    };

    const METHOD_TRANSLATIONS: { [key: string]: string } = {
      POST: "Creación de",
      PUT: "Actualización de",
      PATCH: "Modificación parcial de",
      DELETE: "Eliminación de",
    };

    const urlParts = url
      .split("/")
      .filter((part: string) => part !== "" && part !== "api");
    const endpoint = urlParts[0] || "unknown";
    const resourceId = urlParts[1] || null;

    const resourceType = ENDPOINT_TO_RESOURCE[endpoint] || endpoint;
    const actionPrefix = METHOD_TRANSLATIONS[method] || method;

    return {
      resourceType,
      resourceId,
      action: `${actionPrefix} ${resourceType}`,
    };
  }
}
