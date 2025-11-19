import { NextResponse } from "next/server";
import { Container } from "@/src/infrastructure/di/Container";

export async function GET() {
  try {
    const container = Container.getInstance();
    const statisticsMedicalService = container.get<any>("MedicalStatisticsService");

    const statisticsMedical = await statisticsMedicalService.getMedicalStatistics();

    return NextResponse.json(statisticsMedical, { status: 200 });
  } catch (error: any) {
    console.error("Statistics API error:", error);
    return NextResponse.json(
      { error: error.message || "Error al obtener estadísticas" },
      { status: 500 }
    );
  }
}
