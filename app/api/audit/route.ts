import { NextRequest, NextResponse } from "next/server";
import { Container } from "@/src/infrastructure/di/Container";
import { AuditService } from "@/src/application/services/AuditService";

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
