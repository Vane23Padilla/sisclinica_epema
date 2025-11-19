import { Container } from "@/src/infrastructure/di/Container";
import { type NextRequest, NextResponse } from "next/server";
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const {
      medical_record_id,
      msp_form_id,
      patient_id,
      doctor_id,
      data,
      file_url,
    } = await request.json();

    const container = Container.getInstance();
    const completeFormService = container.get<any>("CompleteFormService");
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
    return NextResponse.json(
      { error: "Error al actualizar formulario completo" },
      { status: 500 }
    );
  }
}
