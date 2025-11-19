import z from "zod";

export const isValidEcuadorianId = (cedula: string): boolean => {
    if (cedula.length !== 10) return false;
    if (!/^\d+$/.test(cedula)) return false;
  
    const provincia = parseInt(cedula.substring(0, 2));
    if (provincia < 1 || provincia > 24) return false;
  
    const digitos = cedula.split("").map(Number);
    const coeficientes = [2, 1, 2, 1, 2, 1, 2, 1, 2];
  
    let total = 0;
    for (let i = 0; i < 9; i++) {
      let producto = digitos[i] * coeficientes[i];
      if (producto >= 10) {
        producto = producto - 9;
      }
      total += producto;
    }
  
    const digitoVerificadorCalculado = total % 10 === 0 ? 0 : 10 - (total % 10);
    return digitoVerificadorCalculado === digitos[9];
  };
  
  export const cedulaSchema = z
  .string()
  .length(10, "La cédula debe tener exactamente 10 dígitos")
  .regex(/^\d+$/, "La cédula debe contener solo números")
  .refine(
    (cedula) => {
      const provincia = parseInt(cedula.substring(0, 2));
      return provincia >= 1 && provincia <= 24;
    },
    {
      message:
        "Los dos primeros dígitos deben corresponder a una provincia válida del Ecuador (01-24)",
    }
  )
  .refine(isValidEcuadorianId, {
    message: "La cédula no es válida. Verifique el número.",
  });


  export type CedulaInput = z.infer<typeof cedulaSchema>;