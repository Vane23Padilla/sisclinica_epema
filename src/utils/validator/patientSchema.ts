import z from "zod";
import { cedulaSchema, isValidEcuadorianId } from "./shared";

export const patientRegisterSchema = z.object({
  cedula: cedulaSchema,
  nombres: z.string().min(2, "Los nombres deben tener al menos 2 caracteres"),
  apellidos: z
    .string()
    .min(2, "Los apellidos deben tener al menos 2 caracteres"),
  genero: z.enum(["Masculino", "Femenino", "Otro"]),
  fecha_nacimiento: z
    .string()
    .min(10, "La fecha de nacimiento debe tener al menos 10 caracteres"),
  direccion: z
    .string()
    .min(10, "La dirección debe tener al menos 10 caracteres")
    .optional(),
  email: z.string().email("El email debe ser válido").optional(),
  telefono: z
    .string()
    .min(10, "El teléfono debe tener al menos 10 caracteres")
    .optional(),
  tipoPaciente: z.enum(["general", "ocupacional"], {
    required_error: "El tipo de paciente es requerido",
  }),
});

export type PatientRegisterInput = z.infer<typeof patientRegisterSchema>;
