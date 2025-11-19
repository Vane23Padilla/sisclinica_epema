import { Container } from "@/src/infrastructure/di/Container";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const container = Container.getInstance();
    const completeFormService = container.get<any>("CompleteFormService");
    const completeForm = await completeFormService.createCompleteForm(body);
    return NextResponse.json({ completeForm });
  } catch (error) {
    return NextResponse.json(
      { error: "Error al crear el formulario completo" },
      { status: 500 }
    );
  }
}
        