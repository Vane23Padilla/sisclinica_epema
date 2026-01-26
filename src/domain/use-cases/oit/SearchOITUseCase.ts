// src/domain/use-cases/oit/SearchOITUseCase.ts

import { OIT } from "@/src/domain/entities/OIT";
import { OITRepository } from "@/src/domain/repositories/OITRepository";

/**
 * Caso de Uso: Buscar códigos OIT por término
 * 
 * ⭐ Caso de uso MÁS IMPORTANTE para el formulario
 * Encapsula la lógica de negocio para buscar códigos OIT
 * mientras el usuario escribe
 */
export class SearchOITUseCase {
  constructor(private readonly oitRepository: OITRepository) {}

  /**
   * Ejecuta el caso de uso
   * @param searchTerm - Término de búsqueda
   * @param limit - Límite de resultados (opcional)
   * @returns Promise con códigos OIT que coinciden
   */
  async execute(searchTerm: string, limit?: number): Promise<OIT[]> {
    // Validación de negocio: el término no puede estar vacío
    if (!searchTerm || searchTerm.trim().length === 0) {
      return [];
    }

    // Limpia el término de búsqueda
    const cleanedTerm = searchTerm.trim();

    try {
      const codes = await this.oitRepository.search(cleanedTerm, limit);
      return codes;
    } catch (error) {
      console.error("❌ Error en SearchOITUseCase:", error);
      throw new Error(`Error al buscar códigos OIT con término: ${searchTerm}`);
    }
  }
}