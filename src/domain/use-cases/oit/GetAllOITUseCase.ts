// src/domain/use-cases/oit/GetAllOITUseCase.ts

import { OIT } from "@/src/domain/entities/OIT";
import { OITRepository } from "@/src/domain/repositories/OITRepository";

/**
 * Caso de Uso: Obtener todos los códigos OIT
 * 
 * Encapsula la lógica de negocio para obtener todos los códigos OIT
 * Útil para cargas iniciales o cuando se necesita el catálogo completo
 */
export class GetAllOITUseCase {
  constructor(private readonly oitRepository: OITRepository) {}

  /**
   * Ejecuta el caso de uso
   * @returns Promise con todos los códigos OIT
   */
  async execute(): Promise<OIT[]> {
    try {
      const codes = await this.oitRepository.findAll();
      return codes;
    } catch (error) {
      console.error("❌ Error en GetAllOITUseCase:", error);
      throw new Error("Error al obtener todos los códigos OIT");
    }
  }
}