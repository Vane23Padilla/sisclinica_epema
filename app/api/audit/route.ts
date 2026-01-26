import { NextRequest, NextResponse } from "next/server";
import { Container } from "@/src/infrastructure/di/Container";
import { AuditService } from "@/src/application/services/AuditService";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "10");

    const container = Container.getInstance();
    const auditService = container.get<AuditService>("AuditService");

    const logs = await auditService.getRecentLogs(limit);

    return NextResponse.json({
      ok: true,
      logs,
    });
  } catch (error) {
    console.error("Get audit logs error:", error);
    return NextResponse.json(
      { ok: false, error: "Error al obtener logs de auditoría" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const {
      userId,
      userCedula,
      userTipo,
      url,
      method,
      ip,
      userAgent,
      requestData,
      deviceName,
    } = await req.json();

    const container = Container.getInstance();
    const auditService = container.get<AuditService>("AuditService");

    await auditService.logAction({
      userId,
      userCedula,
      userTipo,
      url,
      method,
      ip,
      userAgent,
      requestData,
      deviceName,
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error en auditoría API:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message,
      },
      { status: 500 }
    );
  }
}
