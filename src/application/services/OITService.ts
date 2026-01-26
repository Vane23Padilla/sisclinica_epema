// src/application/services/OITService.ts

import { OIT } from "@/src/domain/entities/OIT";
import { GetAllOITUseCase } from "@/src/domain/use-cases/oit/GetAllOITUseCase";
import { SearchOITUseCase } from "@/src/domain/use-cases/oit/SearchOITUseCase";
import { GetOITByCodeUseCase } from "@/src/domain/use-cases/oit/GetOITByCodeUseCase";

/**
 * Servicio de Aplicación para OIT
 * 
 * Orquesta los casos de uso y proporciona una API simplificada
 * para que los controladores (API routes) y la UI puedan consumir
 */
export class OITService {
  constructor(
    private readonly getAllOITUseCase: GetAllOITUseCase,
    private readonly searchOITUseCase: SearchOITUseCase,
    private readonly getOITByCodeUseCase: GetOITByCodeUseCase
  ) {}

  /**
   * Obtiene todos los códigos OIT
   * @returns Promise con todos los códigos
   */
  async getAllOITCodes(): Promise<OIT[]> {
    return await this.getAllOITUseCase.execute();
  }

  /**
   * Busca códigos OIT por término de búsqueda
   * ⭐ Método MÁS IMPORTANTE para el formulario
   * 
   * @param searchTerm - Término de búsqueda
   * @param limit - Límite de resultados (opcional)
   * @returns Promise con códigos que coinciden
   */
  async searchOIT(searchTerm: string, limit?: number): Promise<OIT[]> {
    return await this.searchOITUseCase.execute(searchTerm, limit);
  }

  /**
   * Obtiene un código OIT específico por su código
   * @param oitCode - Código OIT (ej: "1.2.01")
   * @returns Promise con el código encontrado o null
   */
  async getOITByCode(oitCode: string): Promise<OIT | null> {
    return await this.getOITByCodeUseCase.execute(oitCode);
  }

  /**
   * Valida si un código OIT existe
   * @param oitCode - Código OIT a validar
   * @returns Promise<boolean> - true si existe, false si no
   */
  async validateOITCode(oitCode: string): Promise<boolean> {
    if (!oitCode || oitCode.trim().length === 0) {
      return false;
    }

    const code = await this.getOITByCodeUseCase.execute(oitCode);
    return code !== null;
  }

  /**
   * Valida que un código y nombre de OIT coincidan
   * ⭐ Útil para validar campos sincronizados en el formulario
   * 
   * @param oitCode - Código OIT (ej: "1.2.01")
   * @param oitName - Nombre del diagnóstico (ej: "Silicosis")
   * @returns Promise<boolean> - true si coinciden, false si no
   */
  async validateCodeAndName(
    oitCode: string,
    oitName: string
  ): Promise<boolean> {
    if (
      !oitCode ||
      !oitName ||
      oitCode.trim().length === 0 ||
      oitName.trim().length === 0
    ) {
      return false;
    }

    const code = await this.getOITByCodeUseCase.execute(oitCode);

    if (!code) {
      return false;
    }

    // Compara nombres (case-insensitive)
    return (
      code.oitName.toLowerCase().trim() === oitName.toLowerCase().trim()
    );
  }
}