import { Container } from "@/src/infrastructure/di/Container";
import { NextResponse } from "next/server";

interface RouteParams {
  params: {
    id: string;
  };
}

export async function PUT(req: Request, { params }: RouteParams) {
  try {
    const body = await req.json();
    const { id } = params;

    const container = Container.getInstance();
    const doctorService = container.get<any>("DoctorService");

    const updatedDoctor = await doctorService.updateDoctor(id, body);

    return NextResponse.json({ doctor: updatedDoctor }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Error al actualizar médico" },
      { status: 400 }
    );
  }
}
