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

  useEffect(() => {
    if (formData.id) {
      setIsEdit(true);
    } else {
      setIsEdit(false);
    }
  }, [formData.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
          errors instanceof Error ? errors.message : "Error al crear paciente"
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
                onValueChange={(value: "general" | "ocupacional") =>
                  setFormData({ ...formData, tipoPaciente: value })
                }
              >
                <SelectTrigger className="border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20">
                  <SelectValue placeholder="Seleccionar tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="ocupacional">Ocupacional</SelectItem>
                </SelectContent>
              </Select>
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
                <SelectTrigger className="border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20">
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
                value={
                  formData.fecha_nacimiento
                    ? new Date(formData.fecha_nacimiento)
                        .toISOString()
                        .split("T")[0]
                    : ""
                }
                onChange={(e) =>  
                  setFormData({
                    ...formData,
                    fecha_nacimiento: e.target.value,
                  })
                }
                required
                className="border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20"
              />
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
                onInput={(e) => {
                  const input = e.target as HTMLInputElement;
                  input.value = input.value.replace(/\D/g, "");
                }}
                onChange={(e) =>
                  setFormData({ ...formData, telefono: e.target.value })
                }
                className="border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20"
              />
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
                type="email"
                placeholder="correo@ejemplo.com"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20"
              />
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
