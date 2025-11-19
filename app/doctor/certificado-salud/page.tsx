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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Save, Download } from "lucide-react";
import * as XLSX from "xlsx-js-style";
import ExcelJS from "exceljs";
import fs from "fs";

interface MedicalEvaluationFormData {
  // Sección A
  institutionName: string;
  ciuuCode: string;
  healthEstablishment: string;
  unicodigo: string;
  firstSurname: string;
  secondSurname: string;
  firstName: string;
  secondName: string;
  gender: string;
  idNumber: string;
  examDate: string;

  // Sección B
  emissionDate: string;
  evaluationType: string;

  // Sección C
  aptitude: string;
  generalDiseases: string;

  // Sección D
  retirementHealth: string;
  retirementObservations: string;

  // Sección E
  recommendations: string;

  // Sección F
  professionalName: string;
  professionalCode: string;
}

export default function MedicalEvaluationForm() {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Certificado Salud");

  // Insertar imagen
  const imageId = workbook.addImage({
    filename: "Epema.png",
    extension: "png",
  });
  sheet.addImage(imageId, {
    tl: { col: 0, row: 0 },
    ext: { width: 120, height: 120 },
  });

  const [formData, setFormData] = useState<MedicalEvaluationFormData>({
    // Sección A
    institutionName: "",
    ciuuCode: "",
    healthEstablishment: "",
    unicodigo: "",
    firstSurname: "",
    secondSurname: "",
    firstName: "",
    secondName: "",
    gender: "",
    idNumber: "",
    examDate: "",

    // Sección B
    emissionDate: "",
    evaluationType: "",

    // Sección C
    aptitude: "",
    generalDiseases: "",

    // Sección D
    retirementHealth: "",
    retirementObservations: "",

    // Sección E
    recommendations: "",

    // Sección F
    professionalName: "",
    professionalCode: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (
    name: keyof MedicalEvaluationFormData,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Aquí iría la lógica para enviar los datos
  };

  async function exportToExcel() {
    try {
      const response = await fetch("/3.xlsx");
      const arrayBuffer = await response.arrayBuffer();

      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(arrayBuffer);
      const worksheet = workbook.getWorksheet(1);

      // Llenar datos directamente como en la primera vista
      worksheet.getCell("A5").value = formData.institutionName;
      worksheet.getCell("B5").value = formData.ciuuCode;
      
      worksheet.getCell("C5").value = formData.healthEstablishment;
      worksheet.getCell("E5").value = formData.unicodigo;
      worksheet.getCell("G5").value = formData.firstSurname;
      worksheet.getCell("H5").value = formData.secondSurname;
      worksheet.getCell("A7").value = formData.firstName;
      worksheet.getCell("B7").value = formData.secondName;
      worksheet.getCell("E7").value = formData.gender;
      worksheet.getCell("F7").value = formData.idNumber;
      worksheet.getCell("H7").value = formData.examDate;
      worksheet.getCell("B10").value = formData.emissionDate;
      worksheet.getCell("B17").value = formData.generalDiseases;
      worksheet.getCell("D21").value = formData.retirementObservations;
      worksheet.getCell("A25").value = formData.recommendations;
      worksheet.getCell("B30").value = formData.professionalName;
      worksheet.getCell("D30").value = formData.professionalCode;

      // Para opciones múltiples (evaluationType)
      worksheet.getCell("D11").value =
        formData.evaluationType === "INGRESO" ? "[X]" : "[ ]";
      worksheet.getCell("F11").value =
        formData.evaluationType === "PERIÓDICO" ? "[X]" : "[ ]";
      worksheet.getCell("H11").value =
        formData.evaluationType === "REINTEGRO" ? "[X]" : "[ ]";
      worksheet.getCell("J11").value =
        formData.evaluationType === "SALIDA" ? "[X]" : "[ ]";

      // Para aptitude
      worksheet.getCell("B15").value =
        formData.aptitude === "APTO" ? "[X]" : "[ ]";
      worksheet.getCell("D15").value =
        formData.aptitude === "OBSERVACION" ? "[X]" : "[ ]";
      worksheet.getCell("F15").value =
        formData.aptitude === "RESTRICCIONES" ? "[X]" : "[ ]";
      worksheet.getCell("H15").value =
        formData.aptitude === "NO_APTO" ? "[X]" : "[ ]";

      // Para retirementHealth
      worksheet.getCell("F20").value =
        formData.retirementHealth === "SATISFACTORIO" ? "[X]" : "[ ]";
      worksheet.getCell("H20").value =
        formData.retirementHealth === "NO_SATISFACTORIO" ? "[X]" : "[ ]";

      // Generar y descargar el archivo
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Certificado_Salud_${formData.firstSurname}_${formData.firstName}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error al exportar a Excel:", error);
      alert(
        "Ocurrió un error al generar el documento. Por favor, intente nuevamente."
      );
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white/95 backdrop-blur-sm shadow-md border-b border-gray-200 rounded-lg mb-6 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-green-700 to-green-500 rounded-full flex items-center justify-center shadow-md">
                <FileText className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-green-700 to-green-500 bg-clip-text text-transparent">
                  Formulario de Evaluación Médica Ocupacional
                </h1>
                <p className="text-sm text-gray-600 font-medium">
                  Complete todos los campos requeridos para la evaluación médica
                </p>
              </div>
            </div>
            <Button
              onClick={exportToExcel}
              className="bg-green-700 hover:bg-green-600 text-white"
            >
              <Download className="w-5 h-5 mr-2" />
              Exportar a Excel
            </Button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* SECCIÓN A */}
          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200">
              <CardTitle className="text-green-800">
                A. IDENTIFICACIÓN DE LA INSTITUCIÓN - EMPRESA Y USUARIO (A)
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    1. INSTITUCIÓN DEL SISTEMA O NOMBRE DE LA EMPRESA
                  </Label>
                  <Input
                    type="text"
                    name="institutionName"
                    value={formData.institutionName}
                    onChange={handleChange}
                    className="border-gray-300 focus:border-green-500"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    2. CÓDIGO CIIU
                  </Label>
                  <Input
                    type="text"
                    name="ciuuCode"
                    value={formData.ciuuCode}
                    onChange={handleChange}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    3. ESTABLECIMIENTO DE SALUD - EMPRESA
                  </Label>
                  <Input
                    type="text"
                    name="healthEstablishment"
                    value={formData.healthEstablishment}
                    onChange={handleChange}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    4. UNICÓDIGO
                  </Label>
                  <Input
                    type="text"
                    name="unicodigo"
                    value={formData.unicodigo}
                    onChange={handleChange}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    5. PRIMER APELLIDO
                  </Label>
                  <Input
                    type="text"
                    name="firstSurname"
                    value={formData.firstSurname}
                    onChange={handleChange}
                    className="border-gray-300 focus:border-green-500"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    6. SEGUNDO APELLIDO
                  </Label>
                  <Input
                    type="text"
                    name="secondSurname"
                    value={formData.secondSurname}
                    onChange={handleChange}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    7. PRIMER NOMBRE
                  </Label>
                  <Input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    className="border-gray-300 focus:border-green-500"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    8. SEGUNDO NOMBRE
                  </Label>
                  <Input
                    type="text"
                    name="secondName"
                    value={formData.secondName}
                    onChange={handleChange}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">9. SEXO</Label>
                  <Select
                    value={formData.gender}
                    onValueChange={(value) =>
                      handleSelectChange("gender", value)
                    }
                    required
                  >
                    <SelectTrigger className="border-gray-300 focus:border-green-500">
                      <SelectValue placeholder="Seleccione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="F">Femenino</SelectItem>
                      <SelectItem value="M">Masculino</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    10. CÉDULA DE IDENTIDAD
                  </Label>
                  <Input
                    type="text"
                    name="idNumber"
                    value={formData.idNumber}
                    onChange={handleChange}
                    className="border-gray-300 focus:border-green-500"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">
                  11. FECHA DEL EXAMEN
                </Label>
                <Input
                  type="date"
                  name="examDate"
                  value={formData.examDate}
                  onChange={handleChange}
                  className="border-gray-300 focus:border-green-500"
                  required
                />
              </div>
            </CardContent>
          </Card>

          {/* SECCIÓN B */}
          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200">
              <CardTitle className="text-green-800">
                B. DATOS GENERALES
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    1. FECHA DE EMISIÓN:
                  </Label>
                  <Input
                    type="date"
                    name="emissionDate"
                    value={formData.emissionDate}
                    onChange={handleChange}
                    className="border-gray-300 focus:border-green-500"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    2. EVALUACIÓN
                  </Label>
                  <Select
                    value={formData.evaluationType}
                    onValueChange={(value) =>
                      handleSelectChange("evaluationType", value)
                    }
                    required
                  >
                    <SelectTrigger className="border-gray-300 focus:border-green-500">
                      <SelectValue placeholder="Seleccione tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="INGRESO">INGRESO</SelectItem>
                      <SelectItem value="PERIÓDICO">PERIÓDICO</SelectItem>
                      <SelectItem value="REINTEGRO">REINTEGRO</SelectItem>
                      <SelectItem value="SALIDA">SALIDA</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* SECCIÓN C */}
          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200">
              <CardTitle className="text-green-800">
                C. CONCEPTO PARA APTITUD LABORAL
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    id="apto"
                    name="aptitude"
                    value="APTO"
                    checked={formData.aptitude === "APTO"}
                    onChange={handleChange}
                    className="text-green-500 focus:ring-green-500"
                    required
                  />
                  <Label
                    htmlFor="apto"
                    className="text-gray-700 font-medium cursor-pointer"
                  >
                    APTO PARA EL CARGO
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    id="observacion"
                    name="aptitude"
                    value="OBSERVACION"
                    checked={formData.aptitude === "OBSERVACION"}
                    onChange={handleChange}
                    className="text-green-500 focus:ring-green-500"
                  />
                  <Label
                    htmlFor="observacion"
                    className="text-gray-700 font-medium cursor-pointer"
                  >
                    APTO EN OBSERVACIÓN PARA EL CARGO
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    id="restricciones"
                    name="aptitude"
                    value="RESTRICCIONES"
                    checked={formData.aptitude === "RESTRICCIONES"}
                    onChange={handleChange}
                    className="text-green-500 focus:ring-green-500"
                  />
                  <Label
                    htmlFor="restricciones"
                    className="text-gray-700 font-medium cursor-pointer"
                  >
                    APTO CON RESTRICCIONES
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    id="no-apto"
                    name="aptitude"
                    value="NO_APTO"
                    checked={formData.aptitude === "NO_APTO"}
                    onChange={handleChange}
                    className="text-green-500 focus:ring-green-500"
                  />
                  <Label
                    htmlFor="no-apto"
                    className="text-gray-700 font-medium cursor-pointer"
                  >
                    NO APTO PARA EL CARGO
                  </Label>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">
                  ENFERMEDADES GENERALES
                </Label>
                <Textarea
                  name="generalDiseases"
                  value={formData.generalDiseases}
                  onChange={handleChange}
                  className="border-gray-300 focus:border-green-500 min-h-20"
                  placeholder="Describa las enfermedades generales si aplica"
                />
              </div>
            </CardContent>
          </Card>

          {/* SECCIÓN D */}
          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200">
              <CardTitle className="text-green-800">
                D. CONDICIONES DE SALUD AL MOMENTO DEL RETIRO
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <p className="text-gray-700">
                Después de la valoración médica ocupacional se certifica
                condiciones de salud al momento del retiro
              </p>

              <div className="flex space-x-6">
                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    id="satisfactorio"
                    name="retirementHealth"
                    value="SATISFACTORIO"
                    checked={formData.retirementHealth === "SATISFACTORIO"}
                    onChange={handleChange}
                    className="text-green-500 focus:ring-green-500"
                  />
                  <Label
                    htmlFor="satisfactorio"
                    className="text-gray-700 font-medium cursor-pointer"
                  >
                    SATISFACTORIO
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    id="no-satisfactorio"
                    name="retirementHealth"
                    value="NO_SATISFACTORIO"
                    checked={formData.retirementHealth === "NO_SATISFACTORIO"}
                    onChange={handleChange}
                    className="text-green-500 focus:ring-green-500"
                  />
                  <Label
                    htmlFor="no-satisfactorio"
                    className="text-gray-700 font-medium cursor-pointer"
                  >
                    NO SATISFACTORIO
                  </Label>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">
                  OBSERVACIONES RELACIONADAS CON LAS CONDICIONES DE SALUD AL
                  MOMENTO DEL RETIRO:
                </Label>
                <Textarea
                  name="retirementObservations"
                  value={formData.retirementObservations}
                  onChange={handleChange}
                  className="border-gray-300 focus:border-green-500 min-h-24"
                  placeholder="Describa las observaciones relacionadas con las condiciones de salud"
                />
              </div>
            </CardContent>
          </Card>

          {/* SECCIÓN E */}
          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200">
              <CardTitle className="text-green-800">
                E. RECOMENDACIONES
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <Textarea
                name="recommendations"
                value={formData.recommendations}
                onChange={handleChange}
                className="border-gray-300 focus:border-green-500 min-h-32"
                placeholder="Escriba aquí las recomendaciones"
              />

              <p className="text-sm text-gray-600 italic mt-4">
                "Con este documento certifico que el trabajador se ha sometido a
                la evaluación médica requerida para (el ingreso / la ejecución /
                el reintegro y retiro) al puesto laboral y se ha informado sobre
                los riesgos relacionados con el trabajo emitiendo
                recomendaciones relacionadas con su estado de salud."
              </p>

              <p className="text-sm text-gray-600 mt-2">
                La presente certificación se expide con base en la historia
                ocupacional del trabajador, la cual tiene carácter de
                confidencial
              </p>
            </CardContent>
          </Card>

          {/* SECCIÓN F */}
          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200">
              <CardTitle className="text-green-800">
                F. DATOS DEL PROFESIONAL
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    NOMBRE Y APELLIDO
                  </Label>
                  <Input
                    type="text"
                    name="professionalName"
                    value={formData.professionalName}
                    onChange={handleChange}
                    className="border-gray-300 focus:border-green-500"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">CÓDIGO</Label>
                  <Input
                    type="text"
                    name="professionalCode"
                    value={formData.professionalCode}
                    onChange={handleChange}
                    className="border-gray-300 focus:border-green-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    FIRMA Y SELLO
                  </Label>
                  <div className="border-2 border-dashed border-gray-300 h-24 rounded-md flex items-center justify-center text-gray-400">
                    Espacio para firma y sello
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    FIRMA TRABAJADOR
                  </Label>
                  <div className="border-2 border-dashed border-gray-300 h-24 rounded-md flex items-center justify-center text-gray-400">
                    Espacio para firma del trabajador
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-center gap-4 mt-8">
            <Button
              type="submit"
              className="bg-green-700 hover:bg-green-600 text-white px-8 py-3 shadow-md"
            >
              <Save className="w-5 h-5 mr-2" />
              Guardar Formulario
            </Button>
            <Button
              type="button"
              onClick={exportToExcel}
              className="bg-blue-700 hover:bg-blue-600 text-white px-8 py-3 shadow-md"
            >
              <Download className="w-5 h-5 mr-2" />
              Exportar a Excel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
