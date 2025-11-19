// app/api/auth/login/route.ts
import { Container } from "@/src/infrastructure/di/Container";
import { loginSchema } from "@/src/utils/validator/auth";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validatedData = loginSchema.parse(body);
    const container = Container.getInstance();
    const authService = container.get<any>("AuthService");
    const { user, redirectUrl, token } = await authService.login(validatedData);
    return NextResponse.json({ user, redirectUrl, token }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Error al iniciar sesión" },
      { status: 401 }
    );
  }
}


