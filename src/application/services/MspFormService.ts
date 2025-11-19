import { MspForm } from "@/src/domain/entities/MspForm";
import { GetMspFormsUseCase } from "@/src/domain/use-cases/msp-form/GetMspFormUseCase";

export class MspFormService {
  constructor(private getMspFormsUseCase: GetMspFormsUseCase) {
  }

  async getMspForms(): Promise<MspForm[]> {
    return await this.getMspFormsUseCase.execute();
  }
}
