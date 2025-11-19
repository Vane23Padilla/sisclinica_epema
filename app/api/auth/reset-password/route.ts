import { Container } from "@/src/infrastructure/di/Container";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    const container = Container.getInstance();
    const authService = container.get<any>("AuthService");
    await authService.sendCode(email);
    return NextResponse.json({
      ok: true,
      message: "Código enviado correctamente",
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        ok: false,
        message: error.message || "Error al restablecer la contraseña",
      },
      { status: error.status || 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { code, email, password } = await req.json();
    const container = Container.getInstance();
    const authService = container.get<any>("AuthService");
    const completeForm = await authService.resetPassword(email, code, password);
    return NextResponse.json({
      ok: true,
      message: "Contraseña restablecida correctamente",
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        ok: false,
        message: error.message || "Error al restablecer la contraseña",
      },
      { status: error.status || 500 }
    );
  }
}
