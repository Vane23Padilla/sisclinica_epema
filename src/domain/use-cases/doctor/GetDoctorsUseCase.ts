// src/domain/use-cases/doctor/GetDoctorsUseCase.ts
import type { User } from "../../entities/User";
import type { UserRepository } from "../../repositories/UserRepository";

export class GetDoctorsUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(): Promise<User[]> {
    const allUsers = await this.userRepository.findAll();
    let doctors = allUsers.filter(
      (user) => user.tipo === "doctor" && user.activo
    );
    doctors.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return doctors;
  }
}
