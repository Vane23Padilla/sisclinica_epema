// app/api/auth/register/route.ts
import { Container } from "@/src/infrastructure/di/Container";
import { registerSchema } from "@/src/utils/validator/auth";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validatedData = registerSchema.parse(body);
    const container = Container.getInstance();
    const authService = container.get<any>("AuthService");
    const { user, message } = await authService.register({
      ...validatedData,
      tipo: "doctor",
    });
    return NextResponse.json(
      {
        success: true,
        message,
        user,
      },
      { status: 201 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Error al registrar médico" },
      { status: 400 }
    );
  }
}
