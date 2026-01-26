// src/infrastructure/repositories/MySQLOITRepository.ts

import { OITRepository } from "@/src/domain/repositories/OITRepository";
import { OIT } from "@/src/domain/entities/OIT";
import { executeQuery } from "@/lib/db";

/**
 * Implementación MySQL del Repositorio OIT
 * 
 * Misma estructura y estilo que MySQLICD10Repository
 * - Usa alias SQL (snake_case → camelCase)
 * - No mapeo manual
 * - Sin LIMIT como parámetro
 */
export class MySQLOITRepository implements OITRepository {

  /**
   * Obtiene todos los códigos OIT
   */
  async findAll(): Promise<OIT[]> {
    const rows = await executeQuery(
      `SELECT 
        id,
        chapter_code AS chapterCode,
        chapter_name AS chapterName,
        set_code AS setCode,
        set_name AS setName,
        oit_code AS oitCode,
        oit_name AS oitName,
        created_at AS createdAt
      FROM oit
      ORDER BY oit_code ASC`,
      []
    );

    return rows as OIT[];
  }

  /**
   * Busca un código OIT específico por su código
   */
  async findByCode(code: string): Promise<OIT | null> {
    const rows = await executeQuery(
      `SELECT 
        id,
        chapter_code AS chapterCode,
        chapter_name AS chapterName,
        set_code AS setCode,
        set_name AS setName,
        oit_code AS oitCode,
        oit_name AS oitName,
        created_at AS createdAt
      FROM oit
      WHERE oit_code = ?
      LIMIT 1`,
      [code]
    );

    return rows.length > 0 ? (rows[0] as OIT) : null;
  }

  /**
   * Busca códigos OIT por capítulo
   */
  async findByChapter(chapterCode: string): Promise<OIT[]> {
    const rows = await executeQuery(
      `SELECT 
        id,
        chapter_code AS chapterCode,
        chapter_name AS chapterName,
        set_code AS setCode,
        set_name AS setName,
        oit_code AS oitCode,
        oit_name AS oitName,
        created_at AS createdAt
      FROM oit
      WHERE chapter_code = ?
      ORDER BY oit_code ASC`,
      [chapterCode]
    );

    return rows as OIT[];
  }

  /**
   * Busca códigos OIT por set
   */
  async findBySet(setCode: string): Promise<OIT[]> {
    const rows = await executeQuery(
      `SELECT 
        id,
        chapter_code AS chapterCode,
        chapter_name AS chapterName,
        set_code AS setCode,
        set_name AS setName,
        oit_code AS oitCode,
        oit_name AS oitName,
        created_at AS createdAt
      FROM oit
      WHERE set_code = ?
      ORDER BY oit_code ASC`,
      [setCode]
    );

    return rows as OIT[];
  }

  /**
   * Busca códigos OIT por término de búsqueda
   */
  async search(searchTerm: string): Promise<OIT[]> {
    const searchPattern = `%${searchTerm}%`;

    const rows = await executeQuery(
      `SELECT 
        id,
        chapter_code AS chapterCode,
        chapter_name AS chapterName,
        set_code AS setCode,
        set_name AS setName,
        oit_code AS oitCode,
        oit_name AS oitName,
        created_at AS createdAt
      FROM oit
      WHERE oit_code LIKE ?
         OR oit_name LIKE ?
         OR chapter_name LIKE ?
         OR set_name LIKE ?
      ORDER BY oit_code ASC
      LIMIT 100`,
      [searchPattern, searchPattern, searchPattern, searchPattern]
    );

    return rows as OIT[];
  }
}
