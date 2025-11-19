import { MspForm } from "../../entities/MspForm";
import { MspFormRepository } from "../../repositories/MspFormRepository";

export class GetMspFormsUseCase {
  constructor(private mspFormRepository: MspFormRepository) {}

  async execute(): Promise<MspForm[]> {
    return await this.mspFormRepository.findAll();
  }
}
