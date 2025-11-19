"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Save, Download, Ban } from "lucide-react";
import ExcelJS from "exceljs";
import { useRouter as Rout } from "next/navigation";

interface RadiologyServicesFormData {
  patientName: string;
  age: string;
  date: string;
  professional: string;

  panoramicMaxillary: boolean;
  panoramicSpecial: boolean;
  lateralCranial: boolean;
  cephalometricStudy: boolean;
  atmOpenClosed: boolean;
  paranasalSinuses: boolean;
  axialOcclusal: boolean;
  anteroposterior: boolean;
  posteriorAnterior: boolean;
  bitewing: boolean;
  periapicalConventional: boolean;
  periapicalConventionalNumber: string;
  periapicalDigital: boolean;
  periapicalDigitalNumber: string;
  orthodontics: boolean;
  carpalHand: boolean;

  acetateSplint: boolean;
  whiteningTray: boolean;
  studyModels: boolean;
  extraoralIntraoralPhotos: boolean;
}

export default function RadiologyServicesForm() {
  const [formData, setFormData] = useState<RadiologyServicesFormData>({
    patientName: "",
    age: "",
    date: "",
    professional: "",

    panoramicMaxillary: false,
    panoramicSpecial: false,
    lateralCranial: false,
    cephalometricStudy: false,
    atmOpenClosed: false,
    paranasalSinuses: false,
    axialOcclusal: false,
    anteroposterior: false,
    posteriorAnterior: false,
    bitewing: false,
    periapicalConventional: false,
    periapicalConventionalNumber: "",
    periapicalDigital: false,
    periapicalDigitalNumber: "",
    orthodontics: false,
    carpalHand: false,

    acetateSplint: false,
    whiteningTray: false,
    studyModels: false,
    extraoralIntraoralPhotos: false,
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target as HTMLInputElement;
    
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({
        ...prev,
        [name]: checked,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
  };

  async function exportToExcel() {
    try {
      const response = await fetch("/6.xlsx");

      if (!response.ok) {
        throw new Error(
          `Error al cargar el archivo: ${response.status} ${response.statusText}`
        );
      }

      const arrayBuffer = await response.arrayBuffer();

      if (!arrayBuffer || arrayBuffer.byteLength === 0) {
        throw new Error(
          "El archivo Excel está vacío o no se pudo cargar correctamente"
        );
      }

      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(arrayBuffer);

      const worksheet = workbook.getWorksheet(1);

      if (!worksheet) {
        throw new Error(
          "No se encontró la hoja de trabajo en el archivo Excel"
        );
      }

      worksheet.getCell("A4").value = formData.patientName || "";
      worksheet.getCell("F4").value = formData.age || "";
      worksheet.getCell("N4").value = formData.date || "";
      worksheet.getCell("T4").value = formData.professional || "";

      worksheet.getCell("A8").value = formData.panoramicMaxillary ? "X" : "";
      worksheet.getCell("D9").value = formData.panoramicSpecial ? "Si" : "No";
      worksheet.getCell("F8").value = formData.lateralCranial ? "X" : "";
      worksheet.getCell("R8").value = formData.cephalometricStudy ? "X" : "";

      worksheet.getCell("A11").value = formData.atmOpenClosed ? "X" : "";
      worksheet.getCell("F11").value = formData.paranasalSinuses ? "X" : "";
      worksheet.getCell("A15").value = formData.axialOcclusal ? "X" : "";

      worksheet.getCell("N11").value = formData.anteroposterior ? "X" : "";
      worksheet.getCell("T11").value = formData.posteriorAnterior ? "X" : "";
      worksheet.getCell("N13").value = formData.bitewing ? "X" : "";

      worksheet.getCell("A13").value = formData.periapicalConventional ? "X" : "";
      worksheet.getCell("E13").value = formData.periapicalConventionalNumber || "";
      worksheet.getCell("F13").value = formData.periapicalDigital ? "X" : "";
      worksheet.getCell("M13").value = formData.periapicalDigitalNumber || "";
      worksheet.getCell("N15").value = formData.orthodontics ? "X" : "";

      worksheet.getCell("T13").value = formData.carpalHand ? "X" : "";

      worksheet.getCell("A19").value = formData.acetateSplint ? "X" : "";
      worksheet.getCell("F19").value = formData.whiteningTray ? "X" : "";
      worksheet.getCell("N19").value = formData.studyModels ? "X" : "";
      worksheet.getCell("T19").value = formData.extraoralIntraoralPhotos ? "X" : "";

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Servicios_Radiologicos_${formData.patientName || 'paciente'}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error al exportar a Excel:", error);
      alert(
        `Error: ${error.message}. Verifica que el archivo 6.xlsx esté en la carpeta public.`
      );
    }
  }

  const router = Rout();

  const handleCancel = () => {
    router.back();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-100 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white/95 backdrop-blur-sm shadow-md border-b border-gray-200 rounded-lg mb-6 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-700 to-blue-500 rounded-full flex items-center justify-center shadow-md">
                <FileText className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-700 to-blue-500 bg-clip-text text-transparent">
                  Formulario de Servicios Radiológicos Odontológicos
                </h1>
                <p className="text-sm text-gray-600 font-medium">
                  Complete todos los campos requeridos para los servicios radiológicos
                </p>
              </div>
            </div>
            <Button
              onClick={exportToExcel}
              className="bg-blue-700 hover:bg-blue-600 text-white"
            >
              <Download className="w-5 h-5 mr-2" />
              Exportar a Excel
            </Button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-blue-100 to-cyan-100 border-b border-gray-200">
              <CardTitle className="text-blue-800">
                A. DATOS GENERALES
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">
                  1. NOMBRE DEL PACIENTE
                </Label>
                <Input
                  type="text"
                  name="patientName"
                  value={formData.patientName}
                  onChange={handleChange}
                  className="border-gray-300 focus:border-blue-500"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">
                  2. EDAD
                </Label>
                <Input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  className="border-gray-300 focus:border-blue-500"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">
                  3. FECHA
                </Label>
                <Input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  className="border-gray-300 focus:border-blue-500"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">
                  4. PROFESIONAL
                </Label>
                <Input
                  type="text"
                  name="professional"
                  value={formData.professional}
                  onChange={handleChange}
                  className="border-gray-300 focus:border-blue-500"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-blue-100 to-cyan-100 border-b border-gray-200">
              <CardTitle className="text-blue-800">
                B. RADIOGRAFÍAS ODONTOLÓGICAS
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4 bg-blue-50 rounded-lg">
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="panoramicMaxillary"
                      name="panoramicMaxillary"
                      checked={formData.panoramicMaxillary}
                      onChange={handleChange}
                      className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                    />
                    <Label htmlFor="panoramicMaxillary" className="text-gray-700 font-medium cursor-pointer">
                      PANORÁMICA DE MAXILARES
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 ml-7">
                    <input
                      type="checkbox"
                      id="panoramicSpecial"
                      name="panoramicSpecial"
                      checked={formData.panoramicSpecial}
                      onChange={handleChange}
                      className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                    />
                    <Label htmlFor="panoramicSpecial" className="text-gray-600 text-sm cursor-pointer">
                      Especial
                    </Label>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="lateralCranial"
                    name="lateralCranial"
                    checked={formData.lateralCranial}
                    onChange={handleChange}
                    className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                  />
                  <Label htmlFor="lateralCranial" className="text-gray-700 font-medium cursor-pointer">
                    LATERAL DE CRÁNEO CON PERFIL ÓSEO Y BLANDO
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="cephalometricStudy"
                    name="cephalometricStudy"
                    checked={formData.cephalometricStudy}
                    onChange={handleChange}
                    className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                  />
                  <Label htmlFor="cephalometricStudy" className="text-gray-700 font-medium cursor-pointer">
                    ESTUDIO Y ANÁLISIS CEFALOMÉTRICO
                  </Label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="atmOpenClosed"
                    name="atmOpenClosed"
                    checked={formData.atmOpenClosed}
                    onChange={handleChange}
                    className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                  />
                  <Label htmlFor="atmOpenClosed" className="text-gray-700 font-medium cursor-pointer">
                    ATM BOCA ABIERTA / BOCA CERRADA
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="paranasalSinuses"
                    name="paranasalSinuses"
                    checked={formData.paranasalSinuses}
                    onChange={handleChange}
                    className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                  />
                  <Label htmlFor="paranasalSinuses" className="text-gray-700 font-medium cursor-pointer">
                    SENOS PARANASALES
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="axialOcclusal"
                    name="axialOcclusal"
                    checked={formData.axialOcclusal}
                    onChange={handleChange}
                    className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                  />
                  <Label htmlFor="axialOcclusal" className="text-gray-700 font-medium cursor-pointer">
                    AXIAL U OCULSAL
                  </Label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="anteroposterior"
                    name="anteroposterior"
                    checked={formData.anteroposterior}
                    onChange={handleChange}
                    className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                  />
                  <Label htmlFor="anteroposterior" className="text-gray-700 font-medium cursor-pointer">
                    ANTEROPOSTERIORES
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="posteriorAnterior"
                    name="posteriorAnterior"
                    checked={formData.posteriorAnterior}
                    onChange={handleChange}
                    className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                  />
                  <Label htmlFor="posteriorAnterior" className="text-gray-700 font-medium cursor-pointer">
                    POSTERIOR - ANTERIOR
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="bitewing"
                    name="bitewing"
                    checked={formData.bitewing}
                    onChange={handleChange}
                    className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                  />
                  <Label htmlFor="bitewing" className="text-gray-700 font-medium cursor-pointer">
                    BITÉWING O ALETA DE MORDIDA
                  </Label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-blue-50 rounded-lg">
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="periapicalConventional"
                      name="periapicalConventional"
                      checked={formData.periapicalConventional}
                      onChange={handleChange}
                      className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                    />
                    <Label htmlFor="periapicalConventional" className="text-gray-700 font-medium cursor-pointer">
                      PERIAPICAL CONVENCIONAL
                    </Label>
                  </div>
                  <div className="ml-7">
                    <Label className="text-gray-600 text-sm">Número:</Label>
                    <Input
                      type="text"
                      name="periapicalConventionalNumber"
                      value={formData.periapicalConventionalNumber}
                      onChange={handleChange}
                      className="border-gray-300 focus:border-blue-500 mt-1 w-32"
                      disabled={!formData.periapicalConventional}
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="periapicalDigital"
                      name="periapicalDigital"
                      checked={formData.periapicalDigital}
                      onChange={handleChange}
                      className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                    />
                    <Label htmlFor="periapicalDigital" className="text-gray-700 font-medium cursor-pointer">
                      PERIAPICAL DIGITAL
                    </Label>
                  </div>
                  <div className="ml-7">
                    <Label className="text-gray-600 text-sm">Número:</Label>
                    <Input
                      type="text"
                      name="periapicalDigitalNumber"
                      value={formData.periapicalDigitalNumber}
                      onChange={handleChange}
                      className="border-gray-300 focus:border-blue-500 mt-1 w-32"
                      disabled={!formData.periapicalDigital}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="orthodontics"
                    name="orthodontics"
                    checked={formData.orthodontics}
                    onChange={handleChange}
                    className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                  />
                  <Label htmlFor="orthodontics" className="text-gray-700 font-medium cursor-pointer">
                    ORTODONCIA
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="carpalHand"
                    name="carpalHand"
                    checked={formData.carpalHand}
                    onChange={handleChange}
                    className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                  />
                  <Label htmlFor="carpalHand" className="text-gray-700 font-medium cursor-pointer">
                    CARPAL O DE MANO
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-blue-100 to-cyan-100 border-b border-gray-200">
              <CardTitle className="text-blue-800">
                C. OTROS SERVICIOS
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="acetateSplint"
                    name="acetateSplint"
                    checked={formData.acetateSplint}
                    onChange={handleChange}
                    className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                  />
                  <Label htmlFor="acetateSplint" className="text-gray-700 font-medium cursor-pointer">
                    FÉRULA ACETATO RÍGIDO
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="whiteningTray"
                    name="whiteningTray"
                    checked={formData.whiteningTray}
                    onChange={handleChange}
                    className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                  />
                  <Label htmlFor="whiteningTray" className="text-gray-700 font-medium cursor-pointer">
                    CUBETA PARA BLANQUEAMIENTO
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="studyModels"
                    name="studyModels"
                    checked={formData.studyModels}
                    onChange={handleChange}
                    className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                  />
                  <Label htmlFor="studyModels" className="text-gray-700 font-medium cursor-pointer">
                    MODELOS DE ESTUDIO
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="extraoralIntraoralPhotos"
                    name="extraoralIntraoralPhotos"
                    checked={formData.extraoralIntraoralPhotos}
                    onChange={handleChange}
                    className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                  />
                  <Label htmlFor="extraoralIntraoralPhotos" className="text-gray-700 font-medium cursor-pointer">
                    FOTOGRAFÍAS EXTRAORALES E INTRAORALES
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-center gap-4 mt-8">
            <Button
              type="submit"
              className="bg-blue-700 hover:bg-blue-600 text-white px-8 py-3 shadow-md"
            >
              <Save className="w-5 h-5 mr-2" />
              Guardar Formulario
            </Button>
            <Button
              type="button"
              onClick={exportToExcel}
              className="bg-green-700 hover:bg-green-600 text-white px-8 py-3 shadow-md"
            >
              <Download className="w-5 h-5 mr-2" />
              Exportar a Excel
            </Button>

            <Button
              type="button"
              onClick={handleCancel}
              className="bg-red-600 hover:bg-red-600 text-white px-6 py-3 shadow-md w-full md:w-auto disabled:opacity-60"
            >
              <Ban className="w-5 h-5 mr-2" />
              Cancelar
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}