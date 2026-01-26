// src/domain/use-cases/icd10/GetICD10ByCodeUseCase.ts

import { ICD10Repository } from "@/src/domain/repositories/ICD10Repository";
import { ICD10 } from "@/src/domain/entities/ICD10";

/**
 * Caso de Uso: Obtener Código CIE-10 por Código Específico
 * 
 * Este caso de uso encapsula la lógica de negocio para
 * obtener un código CIE-10 específico mediante su código.
 * 
 * Útil para:
 * - Validar si un código existe
 * - Obtener información completa de un código
 * - Verificar diagnósticos ingresados manualmente
 * 
 * Pertenece a la capa de DOMINIO.
 */
export class GetICD10ByCodeUseCase {
  constructor(private icd10Repository: ICD10Repository) {}

  /**
   * Ejecuta el caso de uso
   * @param code - Código CIE-10 (ej: "A00")
   * @returns Promise con el código encontrado o null
   */
  async execute(code: string): Promise<ICD10 | null> {
    // Regla de negocio: Si no hay código, retornar null
    if (!code || code.trim().length === 0) {
      return null;
    }

    // Normalizar: convertir a mayúsculas y eliminar espacios
    const normalizedCode = code.trim().toUpperCase();

    return await this.icd10Repository.findByCode(normalizedCode);
  }
}