import { Container } from "@/src/infrastructure/di/Container";
import { NextResponse } from "next/server";

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    if (!id) {
      return NextResponse.json(
        { error: "ID no proporcionado" },
        { status: 400 }
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Body inválido o vacío" },
        { status: 400 }
      );
    }

    console.log("📥 BODY RECIBIDO:", body);

    const {
      medical_record_id,
      msp_form_id,
      patient_id,
      doctor_id,
      data,
      file_url,
    } = body;

    if (!medical_record_id || !patient_id) {
      return NextResponse.json(
        { error: "Campos obligatorios faltantes" },
        { status: 400 }
      );
    }

    const container = Container.getInstance();

    const completeFormService = container.get<any>("CompleteFormService");
    if (!completeFormService) {
      throw new Error("CompleteFormService no registrado en el container");
    }

    const completeForm = await completeFormService.updateCompleteForm(id, {
      medical_record_id,
      msp_form_id,
      patient_id,
      doctor_id,
      data,
      file_url,
    });

    return NextResponse.json({ completeForm });
  } catch (error) {
    console.error("❌ ERROR EN PUT /complete-form:", error);

    return NextResponse.json(
      { error: "Error al actualizar formulario completo" },
      { status: 500 }
    );
  }
}
