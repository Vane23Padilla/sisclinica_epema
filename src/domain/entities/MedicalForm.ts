export interface MedicalForm {
  id: string;
  codigo: string;
  nombre: string;
  tipo: "general" | "ocupacional" | "odontologia" | "receta";
  fechaCompletado: Date;
  horaCompletado: string;
  fechaUltimaModificacion: Date;
  horaUltimaModificacion: string;
  medicoId: string;
  pacienteId: string;
  contenido: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateMedicalFormData {
  codigo: string;
  nombre: string;
  tipo: "general" | "ocupacional" | "odontologia" | "receta";
  medicoId: string;
  pacienteId: string;
  contenido: Record<string, any>;
}