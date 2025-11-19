import { NextRequest, NextResponse } from "next/server";
import { Container } from "@/src/infrastructure/di/Container";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const container = Container.getInstance();
    const doctorService = container.get<any>("DoctorService");
    const doctors = await doctorService.getDoctors(search || undefined);

    const formattedDoctors = doctors.map((doctor: any) => ({
      id: doctor.id,
      cedula: doctor.cedula,
      nombres: doctor.nombres,
      apellidos: doctor.apellidos,
      especialidad: doctor.especialidad,
      email: doctor.email,
      telefono: doctor.telefono,
      fechaRegistro: doctor.createdAt.toISOString().split("T")[0],
      activo: doctor.activo,
    }));

    return NextResponse.json({ doctors: formattedDoctors });
  } catch (error) {
    console.error("Get doctors error:", error);
    return NextResponse.json(
      { error: "Error al obtener médicos" },
      { status: 500 }
    );
  }
}
