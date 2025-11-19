import { NextRequest, NextResponse } from "next/server";
import { Container } from "@/src/infrastructure/di/Container";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const doctorId = searchParams.get("doctorId") || undefined;

    const container = Container.getInstance();
    const odontologyStatisticsService = container.get<any>(
      "OdontologyStatisticsService"
    );

    const statistics =
      await odontologyStatisticsService.getOdontologyStatistics(doctorId);

    return NextResponse.json(statistics, { status: 200 });
  } catch (error: any) {
    console.error("Odontology Statistics API error:", error);
    return NextResponse.json(
      {
        error: error.message || "Error al obtener estadísticas de odontología",
      },
      { status: 500 }
    );
  }
}
