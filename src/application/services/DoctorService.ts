import type { User } from "../../domain/entities/User";
import type { GetDoctorsUseCase } from "../../domain/use-cases/doctor/GetDoctorsUseCase";
import type { UpdateDoctorUseCase } from "../../domain/use-cases/doctor/UpdateDoctorUseCase";

export class DoctorService {
  constructor(
    private getDoctorsUseCase: GetDoctorsUseCase,
    private updateDoctorUseCase: UpdateDoctorUseCase
  ) {}

  async getDoctors(): Promise<User[]> {
    return await this.getDoctorsUseCase.execute();
  }
  async updateDoctor(id: string, data: Partial<User>): Promise<User> {
    return await this.updateDoctorUseCase.execute(id, data);
  }
}