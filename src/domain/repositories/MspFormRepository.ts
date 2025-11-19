import { MspForm } from "../entities/MspForm"

export interface MspFormRepository {
    findAll(): Promise<MspForm[]>
    findById(id: string): Promise<MspForm | null>
    findByCodigo(codigo: string): Promise<MspForm | null>
    // create(data: CreateMspFormData): Promise<MspForm>
    // update(id: string, data: Partial<MspForm>): Promise<MspForm>
    // delete(id: string): Promise<void>
}