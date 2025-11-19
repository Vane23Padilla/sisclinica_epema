import type { User, LoginCredentials } from "../../entities/User"
import type { UserRepository } from "../../repositories/UserRepository"

export class LoginUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(credentials: LoginCredentials): Promise<User | null> {
    const user = await this.userRepository.authenticate(credentials)
    if (!user) {
      throw new Error("Credenciales inválidas")
    }
    if (!user.activo) {
      throw new Error("Usuario inactivo")
    }
    return user
  }
}
