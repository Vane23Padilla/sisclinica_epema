// src/validator/doctorSchema.ts
import { z } from "zod";
import { cedulaSchema, isValidEcuadorianId } from "./shared";

const passwordValidation = z
  .string()
  .min(8, {
    message:
      "La contraseña debe tener al menos 8 caracteres, incluyendo una mayúscula, una minúscula, un número y un carácter especial.",
  })
  .regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>_\-\\[\]~`+=;]).{8,}$/,
    {
      message:
        "La contraseña debe tener al menos 8 caracteres, una letra mayúscula, una letra minúscula, un número y un carácter especial.",
    }
  );

export const doctorRegisterSchema = z
  .object({
    cedula: cedulaSchema,
    nombres: z.string().min(2, "Los nombres deben tener al menos 2 caracteres"),
    apellidos: z
      .string()
      .min(2, "Los apellidos deben tener al menos 2 caracteres"),
    genero: z.enum(["Masculino", "Femenino", "Otro"]).optional(),
    fecha_nacimiento: z.string().optional(),
    direccion: z.string().optional(),
    email: z.string().email("Correo electrónico inválido").optional(),
    telefono: z.string().optional(),
    especialidad: z.enum(["Medicina General", "Odontología"]),
    licenseNumber: z.string().optional(),
    subSpecialty: z.string().optional(),
    yearsExperience: z.number().optional(),
    password: passwordValidation,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

export const doctorUpdateSchema = z.object({
  nombres: z.string().min(2, "Los nombres deben tener al menos 2 caracteres"),
  apellidos: z
    .string()
    .min(2, "Los apellidos deben tener al menos 2 caracteres"),
  especialidad: z.enum(["Medicina General", "Odontología"]),
  email: z.string().email("Correo electrónico inválido").optional(),
  telefono: z.string().optional(),
});

export type DoctorRegisterInput = z.infer<typeof doctorRegisterSchema>;
export type DoctorUpdateInput = z.infer<typeof doctorUpdateSchema>;
