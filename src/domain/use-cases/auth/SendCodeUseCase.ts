import { template } from "@/src/utils/template";
import { UserRepository } from "../../repositories/UserRepository";
import { resend } from "@/src/utils/resend";
import { MyError } from "@/src/utils/error/MyError";

export class SendCodeUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(email: string): Promise<void> {
    await this.userRepository.sendCode(email);
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new MyError("Usuario no encontrado", 404);
    }
    const tmp = template({ code: user.code });
    const response = await resend({
      to: user.email,
      subject: "Código de verificación - SISCLINICA",
      html: tmp,
    });
    if (response.error) {
      throw new MyError(
        response.error.message || "Error al enviar el código",
        500
      );
    }
  }
}
