// src/domain/use-cases/auth/RegisterUseCase.ts
import type { CreateUserData, User } from "../../entities/User";
import type { UserRepository } from "../../repositories/UserRepository";

export class RegisterUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(userData: CreateUserData): Promise<User> {
    const existingByCedula = await this.userRepository.findByCedula(
      userData.cedula
    );

    if (existingByCedula) {
      throw new Error("Ya existe un usuario con esta cédula");
    }
    const existingByEmail = await this.userRepository.findByEmail(
      userData.email
    );
    if (existingByEmail) {
      throw new Error("Ya existe un usuario con este email");
    }
    return await this.userRepository.create(userData);
  }
}
