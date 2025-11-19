import { RegisterUseCase } from "@/src/domain/use-cases/auth/RegisterUseCase";
import type {
  CreateUserData,
  LoginCredentials,
  User,
} from "../../domain/entities/User";
import { LoginUseCase } from "../../domain/use-cases/auth/LoginUseCase";
import { generateToken } from "@/lib/jwt";
import { SendCodeUseCase } from "@/src/domain/use-cases/auth/SendCodeUseCase";
import { ResetPasswordUseCase } from "@/src/domain/use-cases/auth/ResetPasswordUseCase";

export class AuthService {
  constructor(
    private loginUseCase: LoginUseCase,
    private registerUseCase: RegisterUseCase,
    private sendCodeUseCase: SendCodeUseCase,
    private resetPasswordUseCase: ResetPasswordUseCase
  ) {}

  async login(credentials: LoginCredentials): Promise<{
    user: User;
    redirectUrl: string;
    token: string;
  }> {
    const user = await this.loginUseCase.execute(credentials);
    if (!user) {
      throw new Error("User not found.");
    }

    const redirectUrl =
      user.tipo === "admin"
        ? "/admin"
        : user.tipo === "doctor"
        ? user.especialidad === "Medicina General"
          ? "/doctor/medicina-general"
          : user.especialidad === "Odontología"
          ? "/doctor/odontologia"
          : "/doctor"
        : "/";

    const token = await generateToken({
      userId: user.id,
      cedula: user.cedula,
      tipo: user.tipo,
      email: user.email,
    });
    return { user, redirectUrl, token };
  }

  async register(userData: CreateUserData): Promise<{
    user: User;
    message: string;
  }> {
    const user = await this.registerUseCase.execute(userData);
    return {
      user,
      message: "Médico registrado exitosamente",
    };
  }

  async logout() {
    // si usas cookie httpOnly, el logout es borrar la cookie en la ruta
    return true;
  }

  async sendCode(email: string): Promise<void> {
    await this.sendCodeUseCase.execute(email);
  }

  async resetPassword(
    email: string,
    code: string,
    password: string
  ): Promise<void> {
    await this.resetPasswordUseCase.execute(email, code, password);
  }
}
