import { CompleteForm } from "../../entities/CompleteForm";
import { CompleteFormRepository } from "../../repositories/CompleteForm";

export class UpdateCompleteFormUseCase {
  constructor(private completeFormRepository: CompleteFormRepository) {}

  async execute(
    id: string,
    data: Partial<CompleteForm>
  ): Promise<CompleteForm> {
    return await this.completeFormRepository.update(id, data);
  }
}
