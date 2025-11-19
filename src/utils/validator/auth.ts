// src/validator/authSchema.ts
import { z } from "zod";
import { cedulaSchema, isValidEcuadorianId } from "./shared";

export const passwordSchema = z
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
  
export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: passwordSchema,
});

export const registerSchema = z
  .object({
    cedula: cedulaSchema,
    nombres: z.string().min(2, "Los nombres son requeridos"),
    apellidos: z.string().min(2, "Los apellidos son requeridos"),
    especialidad: z.enum(["Medicina General", "Odontología"], {
      errorMap: () => ({ message: "Especialidad no válida" }),
    }),
    email: z.string().email("Email inválido"),
    telefono: z.string().optional(),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
