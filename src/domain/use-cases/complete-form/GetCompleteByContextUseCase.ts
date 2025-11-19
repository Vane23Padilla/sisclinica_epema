import {
    CompleteForm,
  } from "../../entities/CompleteForm";
  import { CompleteFormRepository } from "../../repositories/CompleteForm";
  
  export class GetCompleteByContextUseCase {
    constructor(private completeFormRepository: CompleteFormRepository) {}
  
    async execute(doctorId: string, patientId: string, mspFormId: string): Promise<CompleteForm | null> {
      return await this.completeFormRepository.findByDoctorIdPatientIdMspFormId(doctorId, patientId, mspFormId);
    }
  }
  