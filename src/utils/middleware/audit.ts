// auditMiddleware.ts - VERSIÓN MEJORADA
import { NextRequest, NextResponse } from "next/server";

const ALWAYS_EXCLUDED_PATHS = [
  "/api/auth/login",
  "/api/auth/register",
  "/api/audit",
  "/api/auth/logout",
];

const AUDITED_METHODS = ["POST", "PUT", "PATCH", "DELETE"];

// Mapeo de endpoints a tablas de base de datos
const ENDPOINT_TO_TABLE: { [key: string]: string } = {
  doctors: "users",
  patients: "patients",
  "medical-forms": "medical_forms",
  "medical-records": "medical_records",
  "msp-forms": "msp_forms",
  "completed-forms": "completed_forms",
  statistics: "statistics",
  users: "users",
};

export async function auditMiddleware(req: NextRequest) {
  const url = req.nextUrl.pathname;
  const method = req.method;


  if (ALWAYS_EXCLUDED_PATHS.some((path) => url.startsWith(path))) {
    return NextResponse.next();
  }

  if (!AUDITED_METHODS.includes(method)) {
    return NextResponse.next();
  }

  try {
    const userId = req.headers.get("x-user-id");
    const userCedula = req.headers.get("x-user-cedula");
    const userTipo = req.headers.get("x-user-tipo");

    if (!userId || !userCedula || !userTipo) {
      return NextResponse.next();
    }

    const ip =
      req.ip ||
      req.headers.get("x-real-ip") ||
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";

    const userAgent = req.headers.get("user-agent") || "unknown";

    // Intentar obtener el body para capturar los datos modificados
    let requestData = null;
    try {
      // Clonar la request para leer el body sin consumirlo
      const clonedRequest = req.clone();
      requestData = await clonedRequest.json();
    } catch (error) {
      // Si no hay JSON body o no se puede parsear, continuar
      requestData = { note: "No se pudo obtener el cuerpo de la solicitud" };
    }

    const result = await fetch(`${req.nextUrl.origin}/api/audit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId,
        userCedula,
        userTipo,
        url,
        method,
        ip,
        userAgent,
        requestData, // ← ¡ESTE ES EL DATO IMPORTANTE!
      }),
    });

  } catch (error) {
    console.error("❌ Error en auditoría:", error);
  }

  return NextResponse.next();
}
