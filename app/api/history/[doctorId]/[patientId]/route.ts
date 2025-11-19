// src/presentation/api/history/[doctorId]/[patientId]/route.ts
import { Container } from "@/src/infrastructure/di/Container";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: { doctorId: string; patientId: string } }
) {
  try {
    const { searchParams } = new URL(request.url);
    const formCode = searchParams.get("codigo") || "all"; // CAMBIO: ahora usa "codigo"
    const formType = searchParams.get("tipo") || "all"; // CAMBIO: ahora usa "codigo"

    const container = Container.getInstance();
    const formHistoryService = container.get("FormHistoryService");

    const history = await formHistoryService.getFormHistory(
      params.doctorId,
      params.patientId,
      formCode !== "all" ? formCode : undefined,
      formType !== "all" ? formType : undefined
    );

    return NextResponse.json({ history });
  } catch (error: any) {
    console.error("Error getting form history:", error);
    return NextResponse.json(
      { error: error.message || "Error al obtener historial de formularios" },
      { status: 500 }
    );
  }
}
