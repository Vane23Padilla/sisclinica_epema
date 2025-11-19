import { MyError } from "@/src/utils/error/MyError";
import { UserRepository } from "../../repositories/UserRepository";

export class ResetPasswordUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(email: string, code: string, password: string): Promise<void> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new MyError("Usuario no encontrado", 404);
    }
    const fechaCodigo = new Date(user.fecha_codigo_password ?? "").getTime();
    const ahora = Date.now();
    const diff = ahora - fechaCodigo;
    if (diff > 1000 * 60 * 5) {
      throw new MyError("Código expirado, solo es válido por 5 minutos", 404);
    }
    if ( code !== user.code) {
      throw new MyError("Código incorrecto, por favor reintente el proceso", 404);
    }
    await this.userRepository.resetPassword(email, code, password);
  }
}
