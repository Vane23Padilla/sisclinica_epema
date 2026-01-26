// src/application/services/ICD10Service.ts

import { GetAllICD10UseCase } from "@/src/domain/use-cases/icd10/GetAllICD10UseCase";
import { SearchICD10UseCase } from "@/src/domain/use-cases/icd10/SearchICD10UseCase";
import { GetICD10ByCodeUseCase } from "@/src/domain/use-cases/icd10/GetICD10ByCodeUseCase";
import { ICD10 } from "@/src/domain/entities/ICD10";

/**
 * Servicio de Aplicación ICD10
 * 
 * Este servicio pertenece a la capa de APLICACIÓN y orquesta
 * los casos de uso del dominio para proporcionar funcionalidades
 * completas de gestión de códigos CIE-10.
 * 
 * Responsabilidades:
 * - Coordinar múltiples casos de uso si es necesario
 * - Proporcionar una API simple para la capa de presentación
 * - Manejar la lógica de aplicación (no de negocio)
 */
export class ICD10Service {
  constructor(
    private getAllICD10UseCase: GetAllICD10UseCase,
    private searchICD10UseCase: SearchICD10UseCase,
    private getICD10ByCodeUseCase: GetICD10ByCodeUseCase
  ) {}

  /**
   * Obtiene todos los códigos CIE-10
   * @returns Promise con array de códigos
   */
  async getAllICD10Codes(): Promise<ICD10[]> {
    return await this.getAllICD10UseCase.execute();
  }

  /**
   * Busca códigos CIE-10 por término de búsqueda
   * 
   * @param searchTerm - Término a buscar (código, nombre, etc.)
   * @returns Promise con array de códigos que coinciden
   * 
   * @example
   * // Buscar por nombre
   * await icd10Service.searchICD10("cólera");
   * 
   * @example
   * // Buscar por código
   * await icd10Service.searchICD10("A00");
   */
  async searchICD10(searchTerm: string): Promise<ICD10[]> {
    return await this.searchICD10UseCase.execute(searchTerm);
  }

  /**
   * Obtiene un código CIE-10 específico por su código
   * 
   * @param code - Código CIE-10 (ej: "A00")
   * @returns Promise con el código encontrado o null
   * 
   * @example
   * const code = await icd10Service.getICD10ByCode("A00");
   * if (code) {
   *   console.log(code.icdName); // "Cólera"
   * }
   */
  async getICD10ByCode(code: string): Promise<ICD10 | null> {
    return await this.getICD10ByCodeUseCase.execute(code);
  }

  /**
   * Valida si un código CIE-10 existe en el sistema
   * 
   * @param code - Código CIE-10 a validar
   * @returns Promise<boolean> - true si existe, false si no
   * 
   * @example
   * const isValid = await icd10Service.validateICD10Code("A00");
   * if (!isValid) {
   *   console.log("Código CIE-10 no válido");
   * }
   */
  async validateICD10Code(code: string): Promise<boolean> {
    const icd10 = await this.getICD10ByCodeUseCase.execute(code);
    return icd10 !== null;
  }

  /**
   * Valida si un código y nombre coinciden
   * Útil para verificar que el usuario seleccionó correctamente
   * 
   * @param code - Código CIE-10
   * @param name - Nombre del diagnóstico
   * @returns Promise<boolean> - true si coinciden, false si no
   * 
   * @example
   * const isMatch = await icd10Service.validateCodeAndName("A00", "Cólera");
   * if (!isMatch) {
   *   console.log("El código y nombre no coinciden");
   * }
   */
  async validateCodeAndName(code: string, name: string): Promise<boolean> {
    const icd10 = await this.getICD10ByCodeUseCase.execute(code);
    
    if (!icd10) {
      return false;
    }

    // Comparación case-insensitive
    return icd10.icdName.toLowerCase().trim() === name.toLowerCase().trim();
  }
}