import { Container } from "@/src/infrastructure/di/Container";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const container = Container.getInstance();
    const mspFormService = container.get<any>("MspFormService");
    const mspForms = await mspFormService.getMspForms();
    return NextResponse.json({ mspForms });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Error al iniciar sesión" },
      { status: 401 }
    );
  }
}
