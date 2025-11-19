import { CreateMedicalAlertData, MedicalAlert } from "../entities/MedicalAlert";

export interface MedicalAlertRepository {
  findById(id: string): Promise<MedicalAlert | null>;
  create(data: CreateMedicalAlertData): Promise<MedicalAlert>;
  createMany(data: CreateMedicalAlertData[]): Promise<Boolean>;
  deleteMany(ids: string[]): Promise<Boolean>;
}
