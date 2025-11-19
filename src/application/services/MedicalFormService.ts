import { CreateMedicalFormData, MedicalForm, MspForm } from "@/src/domain/entities/MedicalForm"
import { CreateMedicalFormUseCase } from "@/src/domain/use-cases/medical-form/CreateMedicalFormUseCase"
import { GetPatientFormsUseCase } from "@/src/domain/use-cases/medical-form/GetPatientFormsUseCase"

export class MedicalFormService {
  constructor(
    private createMedicalFormUseCase: CreateMedicalFormUseCase,
    private getPatientFormsUseCase: GetPatientFormsUseCase,
    private getMspFormsUseCase: GetMspFormsUseCase
  ) {}

  async createForm(data: CreateMedicalFormData): Promise<MedicalForm> {
    return await this.createMedicalFormUseCase.execute(data)
  }

  async getPatientForms(pacienteId: string): Promise<MedicalForm[]> {
    return await this.getPatientFormsUseCase.execute(pacienteId)
  }

  async getMspForms(): Promise<MspForm[]>{
    return await this.getMspFormsUseCase.execute()
  }
}
