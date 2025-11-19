import { type NextRequest, NextResponse } from "next/server";
import { Container } from "@/src/infrastructure/di/Container";
import { patientRegisterSchema } from "@/src/utils/validator/patientSchema";

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const {
      cedula,
      nombres,
      apellidos,
      genero,
      fecha_nacimiento,
      tipoPaciente,
      direccion,
      email,
      telefono,
    } = await request.json();

    try {
      patientRegisterSchema.parse({
        cedula,
        nombres,
        apellidos,
        genero,
        fecha_nacimiento,
        tipoPaciente,
        direccion,
        email,
        telefono,
      });
    } catch (error: any) {
      return NextResponse.json(
        { error: error.message || "Error al actualizar paciente" },
        { status: 400 }
      );
    }
    const container = Container.getInstance();
    const patientService = container.get<any>("PatientService");
    const patientData = {
      cedula,
      nombres,
      apellidos,
      genero,
      fecha_nacimiento,
      tipoPaciente,
      direccion,
      email,
      telefono,
      fechaNacimiento: fecha_nacimiento,
    };
    const updatedPatient = await patientService.updatePatient(id, patientData);

    return NextResponse.json({
      success: true,
      patient: updatedPatient,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Error al actualizar paciente" },
      { status: error.status || 500 }
    );
  }
}
