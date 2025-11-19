import type { User } from "../../entities/User";
import type { UserRepository } from "../../repositories/UserRepository";

export class UpdateDoctorUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(id: string, data: Partial<User>): Promise<User> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new Error("Usuario no encontrado");
    }
    if (user.email !== data.email) {
      const existingByEmail = await this.userRepository.findByEmail(
        data.email ?? "",
        id ?? ""
      );
      if (existingByEmail) {
        throw new Error("Ya existe un usuario con este email");
      }
    }
    return await this.userRepository.update(id, data);
  }
}
