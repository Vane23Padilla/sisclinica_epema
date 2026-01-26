// src/domain/repositories/OITRepository.ts

import { OIT } from "../entities/OIT";

/**
 * Interfaz del Repositorio OIT (Contrato)
 * Define QUÉ operaciones se pueden hacer con los datos OIT
 * NO define CÓMO se hacen (eso lo hace la implementación MySQL)
 * 
 * Principio de Inversión de Dependencias:
 * - El dominio define la interfaz
 * - La infraestructura la implementa
 * - Permite cambiar de MySQL a otra BD sin afectar la lógica de negocio
 */
export interface OITRepository {
  /**
   * Obtiene todos los códigos OIT
   * @returns Promise con array de todos los códigos
   */
  findAll(): Promise<OIT[]>;

  /**
   * Busca un código OIT específico por su código
   * @param oitCode - Código OIT (ej: "1.2.01")
   * @returns Promise con el código encontrado o null
   */
  findByCode(oitCode: string): Promise<OIT | null>;

  /**
   * Busca códigos OIT por capítulo
   * @param chapterCode - Código del capítulo (ej: "1")
   * @returns Promise con array de códigos del capítulo
   */
  findByChapter(chapterCode: string): Promise<OIT[]>;

  /**
   * Busca códigos OIT por set
   * @param setCode - Código del set (ej: "1.2")
   * @returns Promise con array de códigos del set
   */
  findBySet(setCode: string): Promise<OIT[]>;

  /**
   * Busca códigos OIT por término de búsqueda
   * Busca en: código, nombre, nombre del capítulo, nombre del set
   * @param searchTerm - Término de búsqueda
   * @param limit - Límite de resultados (default: 100)
   * @returns Promise con array de códigos que coinciden
   */
  search(searchTerm: string, limit?: number): Promise<OIT[]>;
}