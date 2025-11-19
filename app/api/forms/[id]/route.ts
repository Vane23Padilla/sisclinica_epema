import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

export const runtime = "nodejs"; // permite usar fs
export const dynamic = "force-dynamic"; // evita cacheo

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
    // No hace daño: crea la carpeta si no existe (no-op si ya existe)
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

    // Directorio donde guardar los JSON de Luckysheet
    const utilsDir = path.join(process.cwd(), "lib", "utils", "forms");
    await fs.mkdir(utilsDir, { recursive: true });

    // Nombre del archivo
    const jsonFilename = filename ? `${filename}.json` : `form_${id}.json`;
    const jsonPath = path.join(utilsDir, jsonFilename);

    // Estructura del JSON a guardar
    const dataToSave = {
      id,
      timestamp: new Date().toISOString(),
      filename: jsonFilename,
      sheets,
    };

    // Escribir archivo JSON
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

// DELETE - Opcional: eliminar formulario
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  return NextResponse.json(
    { error: "Método DELETE no implementado aún." },
    { status: 501 }
  );
}

