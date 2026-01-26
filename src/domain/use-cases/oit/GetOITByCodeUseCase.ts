// src/domain/use-cases/oit/GetOITByCodeUseCase.ts

import { OIT } from "@/src/domain/entities/OIT";
import { OITRepository } from "@/src/domain/repositories/OITRepository";

/**
 * Caso de Uso: Obtener un código OIT específico
 * 
 * Encapsula la lógica de negocio para obtener un código OIT
 * por su código exacto (ej: "1.2.01")
 * Útil para validación de códigos ingresados manualmente
 */
export class GetOITByCodeUseCase {
  constructor(private readonly oitRepository: OITRepository) {}

  /**
   * Ejecuta el caso de uso
   * @param oitCode - Código OIT a buscar (ej: "1.2.01")
   * @returns Promise con el código encontrado o null
   */
  async execute(oitCode: string): Promise<OIT | null> {
    // Validación de negocio: el código no puede estar vacío
    if (!oitCode || oitCode.trim().length === 0) {
      return null;
    }

    // Normaliza el código: elimina espacios
    const normalizedCode = oitCode.trim();

    try {
      const code = await this.oitRepository.findByCode(normalizedCode);
      return code;
    } catch (error) {
      console.error("❌ Error en GetOITByCodeUseCase:", error);
      throw new Error(`Error al obtener código OIT: ${oitCode}`);
    }
  }
}