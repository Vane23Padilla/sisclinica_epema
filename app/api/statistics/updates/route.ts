// app/api/statistics/updates/route.ts
import { NextResponse } from "next/server";
import { Container } from "@/src/infrastructure/di/Container";

export async function GET() {
  try {
    const container = Container.getInstance();
    const statisticsService = container.get<any>("StatisticsService");

    const updates = await statisticsService.getRealTimeUpdates();

    return NextResponse.json(updates, { status: 200 });
  } catch (error: any) {
    console.error("Statistics updates API error:", error);
    return NextResponse.json(
      { error: error.message || "Error al obtener actualizaciones" },
      { status: 500 }
    );
  }
}
