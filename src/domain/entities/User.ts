export interface User {
  id: string;
  cedula: string;
  nombres: string;
  apellidos: string;
  genero?: "Masculino" | "Femenino" | "Otro";
  fechaNacimiento?: Date;
  direccion?: string;
  email: string;
  telefono?: string;
  tipo: "patient" | "doctor" | "admin";
  especialidad?: string; // solo aplica si tipo = doctor
  activo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserWithResetPassword {
  id: string;
  cedula: string;
  nombres: string;
  apellidos: string;
  genero?: "Masculino" | "Femenino" | "Otro";
  fechaNacimiento?: Date;
  direccion?: string;
  email: string;
  telefono?: string;
  tipo: "patient" | "doctor" | "admin";
  especialidad?: string; // solo aplica si tipo = doctor
  activo: boolean;
  code: string;
  fecha_codigo_password?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserData {
  cedula: string;
  nombres: string;
  apellidos: string;
  genero?: "Masculino" | "Femenino" | "Otro";
  fechaNacimiento?: Date;
  direccion?: string;
  email: string;
  telefono?: string;
  password: string;
  tipo: "patient" | "doctor" | "admin";
  especialidad?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}
