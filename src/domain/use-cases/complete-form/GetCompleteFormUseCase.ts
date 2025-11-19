import {
  CompleteForm,
} from "../../entities/CompleteForm";
import { CompleteFormRepository } from "../../repositories/CompleteForm";

export class GetCompleteFormUseCase {
  constructor(private completeFormRepository: CompleteFormRepository) {}

  async execute(id: string): Promise<CompleteForm | null> {
    return await this.completeFormRepository.findById(id);
  }
}
