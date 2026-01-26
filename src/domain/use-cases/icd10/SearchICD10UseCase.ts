// src/domain/use-cases/icd10/SearchICD10UseCase.ts

import { ICD10Repository } from "@/src/domain/repositories/ICD10Repository";
import { ICD10 } from "@/src/domain/entities/ICD10";

/**
 * Caso de Uso: Buscar Códigos CIE-10
 * 
 * Este caso de uso encapsula la lógica de negocio para
 * buscar códigos CIE-10 mediante un término de búsqueda.
 * 
 * Reglas de negocio:
 * - Si el término está vacío, retorna array vacío
 * - Elimina espacios en blanco al inicio y final
 * - Busca en: código, nombre, capítulo y set
 * 
 * Pertenece a la capa de DOMINIO.
 */
export class SearchICD10UseCase {
  constructor(private icd10Repository: ICD10Repository) {}

  /**
   * Ejecuta el caso de uso
   * @param searchTerm - Término de búsqueda
   * @returns Promise con códigos CIE-10 que coinciden
   */
  async execute(searchTerm: string): Promise<ICD10[]> {
    // Regla de negocio: Si no hay término, no buscar
    if (!searchTerm || searchTerm.trim().length === 0) {
      return [];
    }

    // Limpiar el término y buscar
    return await this.icd10Repository.search(searchTerm.trim());
  }
}