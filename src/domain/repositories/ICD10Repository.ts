// src/domain/repositories/ICD10Repository.ts

import { ICD10 } from "../entities/ICD10";

/**
 * Interfaz del Repositorio ICD10
 * Define el contrato para acceder a datos de códigos CIE-10
 * 
 * Siguiendo el patrón Repository de la Arquitectura Hexagonal,
 * esta interfaz pertenece al DOMINIO y define QUÉ operaciones
 * son posibles, sin especificar CÓMO se implementan.
 */
export interface ICD10Repository {
  /**
   * Obtiene todos los códigos CIE-10
   * @returns Promise con array de códigos
   */
  findAll(): Promise<ICD10[]>;

  /**
   * Busca un código específico por su código ICD
   * @param code - Código ICD (ej: "A00")
   * @returns Promise con el código encontrado o null
   */
  findByCode(code: string): Promise<ICD10 | null>;

  /**
   * Busca códigos por capítulo
   * @param chapterCode - Código del capítulo (ej: "A00-B99")
   * @returns Promise con array de códigos del capítulo
   */
  findByChapter(chapterCode: string): Promise<ICD10[]>;

  /**
   * Busca códigos por set
   * @param setCode - Código del set (ej: "A00-A09")
   * @returns Promise con array de códigos del set
   */
  findBySet(setCode: string): Promise<ICD10[]>;

  /**
   * Busca códigos por término de búsqueda
   * Busca en: icd_code, icd_name, chapter_name, set_name
   * @param searchTerm - Término a buscar
   * @returns Promise con array de códigos que coinciden
   */
  search(searchTerm: string): Promise<ICD10[]>;
}