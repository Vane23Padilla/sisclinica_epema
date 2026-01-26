// src/domain/entities/OIT.ts

/**
 * Entidad OIT (Organización Internacional del Trabajo)
 * Representa un código de enfermedad ocupacional según clasificación OIT
 */

export interface OIT {
  id: number;
  chapterCode: string;
  chapterName: string;
  setCode: string;
  setName: string;
  oitCode: string;
  oitName: string;
  createdAt: Date;
}

/**
 * Interfaz simplificada para usar en formularios
 * Solo contiene los campos esenciales que se muestran al usuario
 */
export interface OITForForm {
  oitCode: string;
  oitName: string;
  setName: string;
}