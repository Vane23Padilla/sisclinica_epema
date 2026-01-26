// app/api/icd10/route.ts

import { NextRequest, NextResponse } from "next/server";
import { Container } from "@/src/infrastructure/di/Container";
import { ICD10Service } from "@/src/application/services/ICD10Service";

/**
 * GET /api/icd10
 * 
 * Endpoint para consultar códigos CIE-10 (Clasificación Internacional de Enfermedades)
 * 
 * Modos de uso:
 * 1. Sin parámetros: Retorna todos los códigos CIE-10
 * 2. Con ?search=término: Busca códigos que coincidan con el término
 * 
 * @example
 * GET /api/icd10
 * GET /api/icd10?search=cólera
 * GET /api/icd10?search=A00
 */
export async function GET(request: NextRequest) {
  try {
    // Obtener parámetros de búsqueda
    const searchParams = request.nextUrl.searchParams;
    const searchTerm = searchParams.get("search");

    // Obtener servicio ICD10 desde el Container
    const container = Container.getInstance();
    const icd10Service = container.get<ICD10Service>("ICD10Service");

    // Caso 1: Búsqueda con término
    if (searchTerm) {
      const codes = await icd10Service.searchICD10(searchTerm);

      return NextResponse.json({
        ok: true,
        data: codes,
        total: codes.length,
        searchTerm: searchTerm,
      });
    }

    // Caso 2: Obtener todos los códigos
    const allCodes = await icd10Service.getAllICD10Codes();

    return NextResponse.json({
      ok: true,
      data: allCodes,
      total: allCodes.length,
      searchTerm: null,
    });
  } catch (error) {
    console.error("❌ Error en GET /api/icd10:", error);

    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Error al obtener códigos CIE-10",
      },
      { status: 500 }
    );
  }
}