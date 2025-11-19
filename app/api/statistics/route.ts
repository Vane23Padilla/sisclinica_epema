// app/api/statistics/route.ts
import { NextResponse } from "next/server";
import { Container } from "@/src/infrastructure/di/Container";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const tipo = searchParams.get("tipo") || ""; // ocupacional, paciente
    const especialidad = searchParams.get("especialidad") || ""; // Medicina General, Odontología
    const container = Container.getInstance();
    const statisticsService = container.get<any>("StatisticsService");

    const statistics = await statisticsService.getStatistics(
      tipo,
      especialidad
    );

    return NextResponse.json(statistics, { status: 200 });
  } catch (error: any) {
    console.error("Statistics API error:", error);
    return NextResponse.json(
      { error: error.message || "Error al obtener estadísticas" },
      { status: 500 }
    );
  }
}
