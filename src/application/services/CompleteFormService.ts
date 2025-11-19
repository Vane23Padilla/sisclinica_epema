import {
  CompleteForm,
  CreateCompleteFormData,
} from "@/src/domain/entities/CompleteForm";
import { CreateCompleteFormUseCase } from "@/src/domain/use-cases/complete-form/CreateCompleteFormUseCase";
import { GetCompleteByContextUseCase } from "@/src/domain/use-cases/complete-form/GetCompleteByContextUseCase";
import { GetCompleteFormUseCase } from "@/src/domain/use-cases/complete-form/GetCompleteFormUseCase";
import { UpdateCompleteFormUseCase } from "@/src/domain/use-cases/complete-form/UpdateCompleteFormUseCase";

export class CompleteFormService {
  constructor(
    private createCompleteFormUseCase: CreateCompleteFormUseCase,
    private updateCompleteFormUseCase: UpdateCompleteFormUseCase,
    private getCompleteFormUseCase: GetCompleteFormUseCase,
    private getCompleteByContextUseCase: GetCompleteByContextUseCase
  ) {}

  async createCompleteForm(
    data: CreateCompleteFormData
  ): Promise<CompleteForm> {
    return await this.createCompleteFormUseCase.execute(data);
  }

  async updateCompleteForm(
    id: string,
    data: Partial<CompleteForm>
  ): Promise<CompleteForm> {
    return await this.updateCompleteFormUseCase.execute(id, data);
  }

  async getCompleteForm(id: string): Promise<CompleteForm | null> {
    return await this.getCompleteFormUseCase.execute(id);
  }

  async getCompleteByContext(doctorId: string, patientId: string, mspFormId: string): Promise<CompleteForm | null> {
    return await this.getCompleteByContextUseCase.execute(doctorId, patientId, mspFormId);
  }
}
