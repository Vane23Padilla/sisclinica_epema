import { FormHistory, FormHistoryRepository } from "../../entities/FormHistoryRepository";


export class GetFormHistoryUseCase {
  constructor(private formHistoryRepository: FormHistoryRepository) {}

  async execute(
    doctorId: string,
    patientId: string,
    formCode?: string,
    formType?: string,
  ): Promise<FormHistory[]> {
    return await this.formHistoryRepository.findByDoctorAndPatient(
      doctorId,
      patientId,
      formCode,
      formType
    );
  }
}
