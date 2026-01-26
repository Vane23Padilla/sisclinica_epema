// src/infrastructure/repositories/MySQLICD10Repository.ts

import { ICD10Repository } from "@/src/domain/repositories/ICD10Repository";
import { ICD10 } from "@/src/domain/entities/ICD10";
import { executeQuery } from "@/lib/db";

/**
 * Implementación MySQL del Repositorio ICD10
 * 
 * Esta clase pertenece a la INFRAESTRUCTURA y proporciona
 * la implementación concreta usando MySQL como base de datos.
 * 
 * Características:
 * - Convierte snake_case (BD) a camelCase (TypeScript)
 * - Optimiza queries con índices
 * - Limita resultados de búsqueda para rendimiento
 */
export class MySQLICD10Repository implements ICD10Repository {
  
  /**
   * Obtiene todos los códigos CIE-10 ordenados por código
   */
  async findAll(): Promise<ICD10[]> {
    const rows = await executeQuery(
      `SELECT 
        id,
        chapter_code as chapterCode,
        chapter_name as chapterName,
        set_code as setCode,
        set_name as setName,
        icd_code as icdCode,
        icd_name as icdName,
        created_at as createdAt
      FROM icd10
      ORDER BY icd_code ASC`,
      []
    );

    return rows as ICD10[];
  }

  /**
   * Busca un código específico por su código ICD
   * Ejemplo: findByCode("A00") → retorna el código de Cólera
   */
  async findByCode(code: string): Promise<ICD10 | null> {
    const rows = await executeQuery(
      `SELECT 
        id,
        chapter_code as chapterCode,
        chapter_name as chapterName,
        set_code as setCode,
        set_name as setName,
        icd_code as icdCode,
        icd_name as icdName,
        created_at as createdAt
      FROM icd10
      WHERE icd_code = ?
      LIMIT 1`,
      [code]
    );

    return rows.length > 0 ? (rows[0] as ICD10) : null;
  }

  /**
   * Busca todos los códigos de un capítulo
   * Ejemplo: findByChapter("A00-B99") → retorna enfermedades infecciosas
   */
  async findByChapter(chapterCode: string): Promise<ICD10[]> {
    const rows = await executeQuery(
      `SELECT 
        id,
        chapter_code as chapterCode,
        chapter_name as chapterName,
        set_code as setCode,
        set_name as setName,
        icd_code as icdCode,
        icd_name as icdName,
        created_at as createdAt
      FROM icd10
      WHERE chapter_code = ?
      ORDER BY icd_code ASC`,
      [chapterCode]
    );

    return rows as ICD10[];
  }

  /**
   * Busca todos los códigos de un set
   * Ejemplo: findBySet("A00-A09") → retorna enfermedades intestinales
   */
  async findBySet(setCode: string): Promise<ICD10[]> {
    const rows = await executeQuery(
      `SELECT 
        id,
        chapter_code as chapterCode,
        chapter_name as chapterName,
        set_code as setCode,
        set_name as setName,
        icd_code as icdCode,
        icd_name as icdName,
        created_at as createdAt
      FROM icd10
      WHERE set_code = ?
      ORDER BY icd_code ASC`,
      [setCode]
    );

    return rows as ICD10[];
  }

  /**
   * Busca códigos por término de búsqueda
   * 
   * Busca en 4 campos:
   * - icd_code (código CIE-10)
   * - icd_name (nombre de la enfermedad)
   * - chapter_name (nombre del capítulo)
   * - set_name (nombre del set)
   * 
   * Características:
   * - Búsqueda con LIKE para coincidencias parciales
   * - Limita a 100 resultados para rendimiento
   * - Ordena por código para consistencia
   * 
   * Ejemplo: search("cólera") → retorna códigos relacionados con cólera
   * Ejemplo: search("A0") → retorna A00, A01, A02, etc.
   */
  async search(searchTerm: string): Promise<ICD10[]> {
    const searchPattern = `%${searchTerm}%`;
    
    const rows = await executeQuery(
      `SELECT 
        id,
        chapter_code as chapterCode,
        chapter_name as chapterName,
        set_code as setCode,
        set_name as setName,
        icd_code as icdCode,
        icd_name as icdName,
        created_at as createdAt
      FROM icd10
      WHERE icd_code LIKE ? 
         OR icd_name LIKE ?
         OR chapter_name LIKE ?
         OR set_name LIKE ?
      ORDER BY icd_code ASC
      LIMIT 100`,
      [searchPattern, searchPattern, searchPattern, searchPattern]
    );

    return rows as ICD10[];
  }
}