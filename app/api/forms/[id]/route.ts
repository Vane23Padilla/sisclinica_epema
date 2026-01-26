import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { MySQLFormHistoryRepository } from "@/src/infrastructure/repositories/MySQLFormHistoryRepository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const formRepository = new MySQLFormHistoryRepository();

// GET - Leer archivo Excel como base64
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = params?.id?.toString();
  if (!id) {
    return NextResponse.json(
      { error: "Falta parámetro 'id'." },
      { status: 400 }
    );
  }

  const dir = path.join(process.cwd(), "public", "forms");
  const filePath = path.join(dir, `${id}.xlsx`);

  try {
    await fs.mkdir(dir, { recursive: true });
    const fileBuffer = await fs.readFile(filePath);
    const base64 = fileBuffer.toString("base64");
    return NextResponse.json({ data: base64 });
  } catch {
    return NextResponse.json(
      { error: `No se encontró el archivo: ${filePath}` },
      { status: 404 }
    );
  }
}

// PUT - Guardar datos de Luckysheet como JSON
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = params?.id?.toString();
  if (!id) {
    return NextResponse.json(
      { error: "Falta parámetro 'id'." },
      { status: 400 }
    );
  }

  try {
    const body = await req.json();
    const { sheets, filename } = body;

    if (!sheets || !Array.isArray(sheets)) {
      return NextResponse.json(
        { error: "Faltan datos de 'sheets' válidos." },
        { status: 400 }
      );
    }

    const utilsDir = path.join(process.cwd(), "lib", "utils", "forms");
    await fs.mkdir(utilsDir, { recursive: true });

    const jsonFilename = filename ? `${filename}.json` : `form_${id}.json`;
    const jsonPath = path.join(utilsDir, jsonFilename);

    const dataToSave = {
      id,
      timestamp: new Date().toISOString(),
      filename: jsonFilename,
      sheets,
    };

    await fs.writeFile(jsonPath, JSON.stringify(dataToSave, null, 2), "utf8");

    return NextResponse.json({
      success: true,
      message: `Archivo guardado: ${jsonPath}`,
      filename: jsonFilename,
    });
  } catch (error: any) {
    console.error("Error en PUT /api/forms/[id]:", error);
    return NextResponse.json(
      { error: error?.message || "Error interno del servidor" },
      { status: 500 }
    );
  }
}

// POST - Opcional: crear nuevo formulario
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  return NextResponse.json(
    { error: "Método POST no implementado aún." },
    { status: 501 }
  );
}

// 👇 DELETE - Eliminar formulario
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    console.log("🔍 DELETE - Params recibidos:", params); // 👈 DEBUG
    
    const id = params?.id?.toString();

    if (!id) {
      console.error("❌ DELETE - No hay ID"); // 👈 DEBUG
      return NextResponse.json(
        { ok: false, message: "ID del formulario es requerido" },
        { status: 400 }
      );
    }

    console.log("🔍 DELETE - Buscando formulario con ID:", id); // 👈 DEBUG

    // Verificar si el formulario existe en la base de datos
    const form = await formRepository.findById(id);

    console.log("📦 DELETE - Formulario encontrado:", form ? "SÍ" : "NO"); // 👈 DEBUG

    if (!form) {
      return NextResponse.json(
        { ok: false, message: "Formulario no encontrado" },
        { status: 404 }
      );
    }

    console.log("🗑️ DELETE - Eliminando formulario..."); // 👈 DEBUG

    // Eliminar el formulario de la base de datos
    await formRepository.delete(id);

    console.log("✅ DELETE - Formulario eliminado exitosamente"); // 👈 DEBUG

    return NextResponse.json(
      { ok: true, message: "Formulario eliminado exitosamente" },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("❌ DELETE - Error completo:", error); // 👈 DEBUG
    console.error("❌ DELETE - Error message:", error.message); // 👈 DEBUG
    console.error("❌ DELETE - Error stack:", error.stack); // 👈 DEBUG
    
    return NextResponse.json(
      { ok: false, message: error.message || "Error al eliminar el formulario" },
      { status: 500 }
    );
  }
}