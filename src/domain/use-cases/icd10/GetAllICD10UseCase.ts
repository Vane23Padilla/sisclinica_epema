// src/domain/use-cases/icd10/GetAllICD10UseCase.ts

import { ICD10Repository } from "@/src/domain/repositories/ICD10Repository";
import { ICD10 } from "@/src/domain/entities/ICD10";

/**
 * Caso de Uso: Obtener Todos los Códigos CIE-10
 * 
 * Este caso de uso encapsula la lógica de negocio para
 * obtener todos los códigos CIE-10 disponibles en el sistema.
 * 
 * Pertenece a la capa de DOMINIO.
 */
export class GetAllICD10UseCase {
  constructor(private icd10Repository: ICD10Repository) {}

  /**
   * Ejecuta el caso de uso
   * @returns Promise con todos los códigos CIE-10
   */
  async execute(): Promise<ICD10[]> {
    return await this.icd10Repository.findAll();
  }
}