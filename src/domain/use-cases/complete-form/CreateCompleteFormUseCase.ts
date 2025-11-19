import { CompleteForm, CreateCompleteFormData } from "../../entities/CompleteForm";
import { CompleteFormRepository } from "../../repositories/CompleteForm";


export class CreateCompleteFormUseCase {
    constructor(private completeFormRepository:CompleteFormRepository){}

    async execute(data:CreateCompleteFormData):Promise<CompleteForm>{
        return await this.completeFormRepository.create(data)
    }
}