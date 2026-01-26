// src/domain/entities/ICD10.ts

/**
 * Entidad ICD10 (CIE-10)
 * Representa un código de la Clasificación Internacional de Enfermedades
 */
export interface ICD10 {
  id: number;
  chapterCode: string;      // A00-B99
  chapterName: string;       // CIERTAS ENFERMEDADES INFECCIOSAS Y PARASITARIAS
  setCode: string;           // A00-A09
  setName: string;           // ENFERMEDADES INFECCIOSAS INTESTINALES
  icdCode: string;           // A00
  icdName: string;           // Cólera
  createdAt?: Date | string;
}

/**
 * Formato simplificado para uso en formularios
 */
export interface ICD10ForForm {
  code: string;  // icdCode
  name: string;  // icdName
}