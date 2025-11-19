export interface Patient {
  id: string;
  user_id?: string;
  cedula: string;
  nombres: string;
  apellidos: string;
  edad: number;
  genero: "Masculino" | "Femenino" | "Otro";
  tipoPaciente: "general" | "ocupacional";
  ultimaConsulta: string;
  alertas: Alerta[];
  fechaNacimiento?: string;
  direccion?: string;
  email?: string;
  telefono?: string;
  createdAt: Date;
  updatedAt: Date;
  // NUEVOS CAMPOS OPCIONALES
  totalConsultas?: number;
  ultimaConsultaReal?: string;
  siguienteNumeroFormulario?: number;
  ultimoNumeroFormulario?: string;
}

export interface CreatePatientData {
  cedula: string;
  nombres: string;
  apellidos: string;
  genero: "Masculino" | "Femenino" | "Otro";
  tipoPaciente: "general" | "ocupacional";
  fechaNacimiento: string;
  direccion?: string;
  email?: string;
  telefono?: string;
}

interface Alerta {
  tipo: string;
  created_at: string;
  descripcion: string;
}
