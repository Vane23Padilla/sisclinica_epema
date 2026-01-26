"use client";

import type React from "react";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { UserPlus, Edit, Activity } from "lucide-react";

export const ModalRegister = ({
  handleSaveEdit,
  formData,
  setFormData,
  setShowNewPatient,
  showNewPatient,
  isLoadingPatients,
  handleCloseModal,
}: {
  handleSaveEdit: (id: string, patientData: any) => void;
  formData: any;
  setFormData: (data: any) => void;
  setShowNewPatient: (show: boolean) => void;
  showNewPatient: boolean;
  isLoadingPatients: boolean;
  handleCloseModal: () => void;
}) => {
  const [formError, setFormError] = useState("");
  const [isEdit, setIsEdit] = useState(false);
  const [fechaNacimientoError, setFechaNacimientoError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [telefonoError, setTelefonoError] = useState("");

  useEffect(() => {
    if (formData.id) {
      setIsEdit(true);
    } else {
      setIsEdit(false);
    }
  }, [formData.id]);

  const validateFechaNacimiento = (fecha: string): string | null => {
    if (!fecha) return null;

    const fechaNacimiento = new Date(fecha);
    const hoy = new Date();

    // Normalizar las fechas a medianoche para comparación precisa
    hoy.setHours(0, 0, 0, 0);
    fechaNacimiento.setHours(0, 0, 0, 0);

    // Validar que la fecha no sea futura
    if (fechaNacimiento > hoy) {
      return "La fecha de nacimiento no puede ser futura";
    }

    // Calcular edad
    let edad = hoy.getFullYear() - fechaNacimiento.getFullYear();
    const mesActual = hoy.getMonth();
    const mesNacimiento = fechaNacimiento.getMonth();

    if (
      mesActual < mesNacimiento ||
      (mesActual === mesNacimiento && hoy.getDate() < fechaNacimiento.getDate())
    ) {
      edad--;
    }

    // Validar que la edad sea válida (no negativa)
    if (edad < 0) {
      return "La edad calculada no es válida";
    }

    // Validar edad mínima (opcional - puedes comentar estas líneas si no necesitas edad mínima)
    // if (edad < 18) {
    //   return "El paciente debe ser mayor de 18 años";
    // }

    // Validar edad máxima razonable
    if (edad > 150) {
      return "La fecha de nacimiento no es válida";
    }

    return null;
  };

  const handleFechaNacimientoChange = (fecha: string) => {
    setFormData({
      ...formData,
      fecha_nacimiento: fecha,
    });

    const error = validateFechaNacimiento(fecha);
    if (error) {
      setFechaNacimientoError(error);
      // Limpiar el error después de 5 segundos
      setTimeout(() => {
        setFechaNacimientoError("");
      }, 5000);
    } else {
      setFechaNacimientoError("");
    }
  };

  const validateEmail = (email: string): string | null => {
    // Si el email está vacío, es válido (campo opcional)
    if (!email || email.trim() === "") return null;

    // 6. No debe contener espacios
    if (/\s/.test(email)) {
      return "El correo no debe contener espacios";
    }

    // 7. No debe tener caracteres prohibidos
    const caracteresProhibidos = /[(),:;<>[\]{}¿?¡!/#%&*¨]/;
    if (caracteresProhibidos.test(email)) {
      return "El correo contiene caracteres no permitidos";
    }

    // 1. Debe contener un solo símbolo "@"
    const atCount = (email.match(/@/g) || []).length;
    if (atCount === 0) {
      return "El correo debe contener el símbolo @";
    }
    if (atCount > 1) {
      return "El correo solo puede contener un símbolo @";
    }

    const partes = email.split("@");
    const usuario = partes[0];
    const dominioCompleto = partes[1];

    // 2. Validar la parte del usuario (antes del @)
    if (!usuario || usuario.length === 0) {
      return "El correo debe tener un usuario antes del @";
    }

    // No debe iniciar ni terminar con punto
    if (usuario.startsWith(".") || usuario.endsWith(".")) {
      return "El usuario no debe iniciar ni terminar con punto";
    }

    // No debe tener dos puntos seguidos
    if (usuario.includes("..")) {
      return "El usuario no debe tener puntos consecutivos";
    }

    // Solo se permiten letras, números, puntos, guiones y guiones bajos
    const usuarioValido = /^[a-zA-Z0-9._-]+$/;
    if (!usuarioValido.test(usuario)) {
      return "El usuario solo puede contener letras, números, puntos, guiones y guiones bajos";
    }

    // 3. Validar el dominio (después del @)
    if (!dominioCompleto || dominioCompleto.length === 0) {
      return "El correo debe tener un dominio después del @";
    }

    // 4. Debe existir un "." después del dominio
    if (!dominioCompleto.includes(".")) {
      return "El dominio debe contener un punto (ej: gmail.com)";
    }

    const partesdominio = dominioCompleto.split(".");
    const dominio = partesdominio.slice(0, -1).join(".");
    const extension = partesdominio[partesdominio.length - 1];

    // Validar dominio
    if (!dominio || dominio.length === 0) {
      return "El dominio no puede estar vacío";
    }

    // No debe iniciar ni terminar con guion
    if (dominio.startsWith("-") || dominio.endsWith("-")) {
      return "El dominio no debe iniciar ni terminar con guion";
    }

    // 5. Validar la extensión (TLD)
    if (!extension || extension.length < 2) {
      return "La extensión del dominio debe tener mínimo 2 caracteres (ej: .com, .ec)";
    }

    // La extensión no puede tener números ni caracteres especiales
    const extensionValida = /^[a-zA-Z]+$/;
    if (!extensionValida.test(extension)) {
      return "La extensión del dominio solo puede contener letras";
    }

    return null;
  };

  const handleEmailChange = (email: string) => {
    setFormData({
      ...formData,
      email: email,
    });

    const error = validateEmail(email);
    if (error) {
      setEmailError(error);
      // Limpiar el error después de 5 segundos
      setTimeout(() => {
        setEmailError("");
      }, 5000);
    } else {
      setEmailError("");
    }
  };

  const validateTelefono = (telefono: string): string | null => {
    // Si el teléfono está vacío, es válido (campo opcional)
    if (!telefono || telefono.trim() === "") return null;

    // 4. Debe contener únicamente números
    if (!/^\d+$/.test(telefono)) {
      return "El teléfono solo puede contener números";
    }

    // 1. Debe tener exactamente 10 dígitos
    if (telefono.length < 10) {
      return "El número debe tener exactamente 10 dígitos";
    }

    if (telefono.length > 10) {
      return "El número debe tener exactamente 10 dígitos";
    }

    // 2. Debe comenzar con "09"
    if (!telefono.startsWith("09")) {
      return "El número debe comenzar con 09";
    }

    // 3. El tercer dígito debe ser entre 5 y 9
    const tercerDigito = parseInt(telefono[2]);
    if (tercerDigito < 5 || tercerDigito > 9) {
      return "El tercer dígito debe ser 5, 6, 7, 8 o 9 (095, 096, 097, 098, 099)";
    }

    // 5. No puede ser un número repetido o inválido
    // Verificar si todos los dígitos son iguales
    if (/^(.)\1+$/.test(telefono)) {
      return "El número no puede tener todos los dígitos iguales";
    }

    // Verificar patrones inválidos como 0990000000
    const ultimosSieteDigitos = telefono.substring(3);
    if (/^0+$/.test(ultimosSieteDigitos)) {
      return "El número no es válido";
    }

    return null;
  };

  const handleTelefonoChange = (telefono: string) => {
    // Filtrar solo números
    const telefonoLimpio = telefono.replace(/\D/g, "");

    setFormData({
      ...formData,
      telefono: telefonoLimpio,
    });

    const error = validateTelefono(telefonoLimpio);
    if (error) {
      setTelefonoError(error);
      // Limpiar el error después de 5 segundos
      setTimeout(() => {
        setTelefonoError("");
      }, 5000);
    } else {
      setTelefonoError("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validar fecha de nacimiento antes de enviar
    const fechaError = validateFechaNacimiento(formData.fecha_nacimiento);
    if (fechaError) {
      setFechaNacimientoError(fechaError);
      setTimeout(() => {
        setFechaNacimientoError("");
      }, 5000);
      return;
    }

    // Validar email antes de enviar (solo si se proporcionó)
    if (formData.email && formData.email.trim() !== "") {
      const emailErrorValidation = validateEmail(formData.email);
      if (emailErrorValidation) {
        setEmailError(emailErrorValidation);
        setTimeout(() => {
          setEmailError("");
        }, 5000);
        return;
      }
    }

    // Validar teléfono antes de enviar (solo si se proporcionó)
    if (formData.telefono && formData.telefono.trim() !== "") {
      const telefonoErrorValidation = validateTelefono(formData.telefono);
      if (telefonoErrorValidation) {
        setTelefonoError(telefonoErrorValidation);
        setTimeout(() => {
          setTelefonoError("");
        }, 5000);
        return;
      }
    }

    if (
      formData.cedula &&
      formData.nombres &&
      formData.apellidos &&
      formData.genero &&
      formData.fecha_nacimiento &&
      formData.tipoPaciente
    ) {
      try {
        const patientData = {
          cedula: formData.cedula,
          nombres: formData.nombres,
          apellidos: formData.apellidos,
          genero: formData.genero,
          tipoPaciente: formData.tipoPaciente,
          fecha_nacimiento: formData.fecha_nacimiento,
          direccion: formData.direccion,
          email: formData.email,
          telefono: formData.telefono,
        };

        handleSaveEdit(formData.id, patientData);
      } catch (errors) {
        setFormError(
          errors instanceof Error ? errors.message : "Error al crear paciente",
        );
      }
    }
  };

  return (
    <Dialog open={showNewPatient} onOpenChange={handleCloseModal}>
      <DialogContent className="max-w-2xl bg-white border-0 shadow-medical-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2 text-medical-blue">
            {isEdit ? (
              <Edit className="w-5 h-5" />
            ) : (
              <UserPlus className="w-5 h-5" />
            )}
            <span>
              {isEdit ? "Editar Paciente" : "Registrar Nuevo Paciente"}
            </span>
          </DialogTitle>
          <DialogDescription className="text-medical-gray-600">
            {isEdit
              ? "Modifique la información del paciente"
              : "Complete la información del paciente para registrarlo en el sistema"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label
                htmlFor="cedula"
                className="text-medical-gray-700 font-medium"
              >
                Cédula *
              </Label>
              <Input
                id="cedula"
                type="text"
                placeholder="1234567890"
                value={formData.cedula}
                disabled={formData.id !== ""}
                onInput={(e) => {
                  const input = e.target as HTMLInputElement;
                  input.value = input.value.replace(/\D/g, "");
                }}
                onChange={(e) =>
                  setFormData({ ...formData, cedula: e.target.value })
                }
                maxLength={10}
                required
                className={`border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20 ${
                  isEdit ? "bg-medical-gray-100" : ""
                }`}
              />
              {isEdit && (
                <p className="text-xs text-medical-gray-500">
                  La cédula no puede ser modificada
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="tipoPaciente"
                className="text-medical-gray-700 font-medium"
              >
                Tipo de Paciente *
              </Label>
              <Select
                value={formData.tipoPaciente}
                disabled={formData.id !== ""}
                onValueChange={(value: "general" | "ocupacional") =>
                  setFormData({ ...formData, tipoPaciente: value })
                }
              >
                <SelectTrigger
                  className={`border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20 ${
                    isEdit ? "bg-medical-gray-100" : ""
                  }`}
                >
                  <SelectValue placeholder="Seleccionar tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="ocupacional">Ocupacional</SelectItem>
                </SelectContent>
              </Select>
              {isEdit && (
                <p className="text-xs text-medical-gray-500">
                  El tipo de paciente no puede ser modificado
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="genero"
                className="text-medical-gray-700 font-medium"
              >
                Género *
              </Label>
              <Select
                value={formData.genero}
                onValueChange={(value: "Masculino" | "Femenino" | "Otro") =>
                  setFormData({ ...formData, genero: value })
                }
              >
                <SelectTrigger
                  className={`border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20 ${
                    isEdit ? "bg-medical-gray-100" : ""
                  }`}
                >
                  <SelectValue placeholder="Seleccionar género" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Masculino">Masculino</SelectItem>
                  <SelectItem value="Femenino">Femenino</SelectItem>
                  <SelectItem value="Otro">Otro</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="nombres"
                className="text-medical-gray-700 font-medium"
              >
                Nombres *
              </Label>
              <Input
                id="nombres"
                type="text"
                placeholder="Juan Carlos"
                value={formData.nombres}
                onChange={(e) =>
                  setFormData({ ...formData, nombres: e.target.value })
                }
                required
                className="border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="apellidos"
                className="text-medical-gray-700 font-medium"
              >
                Apellidos *
              </Label>
              <Input
                id="apellidos"
                type="text"
                placeholder="Pérez González"
                value={formData.apellidos}
                onChange={(e) =>
                  setFormData({ ...formData, apellidos: e.target.value })
                }
                required
                className="border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="fecha_nacimiento"
                className="text-medical-gray-700 font-medium"
              >
                Fecha de Nacimiento *
              </Label>
              <Input
                id="fecha_nacimiento"
                type="date"
                max={new Date().toISOString().split("T")[0]}
                value={
                  formData.fecha_nacimiento
                    ? new Date(formData.fecha_nacimiento)
                        .toISOString()
                        .split("T")[0]
                    : ""
                }
                onChange={(e) => handleFechaNacimientoChange(e.target.value)}
                required
                className={`border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20 ${
                  fechaNacimientoError ? "border-red-500" : ""
                }`}
              />
              {fechaNacimientoError && (
                <p className="text-xs text-red-600 animate-fade-in">
                  {fechaNacimientoError}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="telefono"
                className="text-medical-gray-700 font-medium"
              >
                Teléfono
              </Label>
              <Input
                id="telefono"
                type="tel"
                placeholder="0999999999"
                maxLength={10}
                value={formData.telefono}
                onChange={(e) => handleTelefonoChange(e.target.value)}
                className={`border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20 ${
                  telefonoError ? "border-red-500" : ""
                }`}
              />
              {telefonoError && (
                <p className="text-xs text-red-600 animate-fade-in">
                  {telefonoError}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="email"
                className="text-medical-gray-700 font-medium"
              >
                Correo Electrónico
              </Label>
              <Input
                id="email"
                type="text"
                placeholder="correo@ejemplo.com"
                value={formData.email}
                onChange={(e) => handleEmailChange(e.target.value)}
                className={`border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20 ${
                  emailError ? "border-red-500" : ""
                }`}
              />
              {emailError && (
                <p className="text-xs text-red-600 animate-fade-in">
                  {emailError}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="direccion"
              className="text-medical-gray-700 font-medium"
            >
              Dirección
            </Label>
            <Input
              id="direccion"
              type="text"
              placeholder="Av. Principal 123, Quito"
              value={formData.direccion}
              onChange={(e) =>
                setFormData({ ...formData, direccion: e.target.value })
              }
              className="border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20"
            />
          </div>

          {formError && (
            <div className="p-3 bg-medical-red-light/20 border border-medical-red/20 rounded-lg">
              <p className="text-medical-red text-sm font-medium">
                {formError}
              </p>
            </div>
          )}

          <div className="flex space-x-2 pt-4">
            <Button
              type="submit"
              disabled={isLoadingPatients}
              className="flex-1 bg-medical-green-dark hover:bg-medical-green text-white shadow-success"
            >
              {isLoadingPatients ? (
                <div className="flex items-center space-x-2">
                  <Activity className="w-4 h-4 animate-spin" />
                </div>
              ) : (
                <>
                  {isEdit ? (
                    <Edit className="w-4 h-4 mr-2" />
                  ) : (
                    <UserPlus className="w-4 h-4 mr-2" />
                  )}
                  {isEdit ? "Actualizar Paciente" : "Registrar Paciente"}
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                handleCloseModal();
              }}
              className="flex-1 border-medical-gray-300 text-medical-gray-700 hover:bg-medical-gray-100"
            >
              Cancelar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
