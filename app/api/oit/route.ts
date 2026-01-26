// app/api/oit/route.ts

import { NextRequest, NextResponse } from "next/server";
import { Container } from "@/src/infrastructure/di/Container";
import { OITService } from "@/src/application/services/OITService";

/**
 * GET /api/oit
 * Endpoint público para códigos OIT
 */
export async function GET(request: NextRequest) {
  try {
    
    const searchParams = request.nextUrl.searchParams;
    const searchTerm = searchParams.get("search");

    const container = Container.getInstance();
    const oitService = container.get<OITService>("OITService");

    console.log("🔵 Service obtenido:", !!oitService);

    if (searchTerm) {
      const codes = await oitService.searchOIT(searchTerm);

      return NextResponse.json({
        ok: true,
        data: codes,
        total: codes.length,
        searchTerm: searchTerm,
      });
    }

    const allCodes = await oitService.getAllOITCodes();

    return NextResponse.json({
      ok: true,
      data: allCodes,
      total: allCodes.length,
      searchTerm: null,
    });
  } catch (error) {
    console.error("❌ Error en GET /api/oit:", error);

    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Error al obtener códigos OIT",
      },
      { status: 500 }
    );
  }
}

// ✅ IMPORTANTE: Configuración de la ruta (igual que icd10)
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';