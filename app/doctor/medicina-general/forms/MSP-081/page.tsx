"use client";

import { useState, useRef, useEffect } from "react";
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
import { FileText, Save, Download, Ban, Loader2 } from "lucide-react";
import ExcelJS from "exceljs";

import { toast } from "sonner";
import { useSearchParams, useParams } from "next/navigation";
import { useCompleteForms } from "@/src/presentation/hooks/useCompleteForms";
import { usePatients } from "@/src/presentation/hooks/usePatients";
import { useAuth } from "@/src/presentation/hooks/useAuth";
import { Toaster } from "@/components/ui/sonner";
import { useRouter as Rout } from "next/navigation";

interface MedicalEvaluationFormData {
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
  numero: string;

  emissionDate: string;
  evaluationType: string;

  aptitude: string;
  generalDiseases: string;

  retirementHealth: string;
  retirementObservations: string;

  recommendations: string;

  professionalName: string;
  professionalCode: string;
}

export default function MedicalEvaluationForm() {
  const searchParams = useSearchParams();
  const [ids, setIds] = useState<{ patientId?: string; doctorId?: string }>({});
  const params = useParams<{ codigo?: string; cedula?: string }>();
  const [resolviendoIds, setResolviendoIds] = useState(true);
  const {
    isLoading,
    error: errorRegisterCompleteForm,
    registerCompleteForm,
    updateCompleteForm,
  } = useCompleteForms();

  const [isExporting, setIsExporting] = useState(false);

  const fetchedRef = useRef(false);
  const { loadPatientByCedula, loadPatientByCedulaWithFormStats } =
    usePatients();
  const { user } = useAuth?.() ?? { user: null };
  const resolvedOnceRef = useRef(false);
  const [cedulaInit] = useState<string>(
    () => searchParams?.get("cedula") || (params as any)?.cedula || "",
  );
  const [isSavingData, setIsSavingData] = useState(false);

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Certificado Salud");

  const imageId = workbook.addImage({
    filename: "Epema.png",
    extension: "png",
  });
  sheet.addImage(imageId, {
    tl: { col: 0, row: 0 },
    ext: { width: 120, height: 120 },
  });

  const [formData, setFormData] = useState<MedicalEvaluationFormData>(() => {
    const defaultData = {
      institutionName: "EP - EMA",
      ciuuCode: "4.0",
      healthEstablishment: "EP - EMA",
      unicodigo: "34018",
      firstSurname: "",
      secondSurname: "",
      firstName: "",
      secondName: "",
      gender: "",
      idNumber: "",
      examDate: "",
      numero: "",

      emissionDate: "",
      evaluationType: "",

      aptitude: "",
      generalDiseases: "",

      retirementHealth: "",
      retirementObservations: "",

      recommendations: "",

      professionalName: "Martha Lorena Núñez Balladares",
      professionalCode: "MSP L42 F118 N 352",
    };

    if (typeof window !== "undefined") {
      try {
        const action = sessionStorage.getItem("action");
        const storedData = sessionStorage.getItem("formData");
        if (storedData && action === "edit") {
          const parsed = JSON.parse(storedData);
          return { ...defaultData, ...parsed };
        }
      } catch (error) {
        console.error("❌ Error parseando sessionStorage:", error);
      }
    }

    return defaultData;
  });

  const [idForm, setIdFrom] = useState<string>(() => {
    const action = sessionStorage.getItem("action");
    if (typeof window !== "undefined" && action === "edit") {
      return sessionStorage.getItem("idForm") || "";
    }
    return "";
  });

  const clearFormSessionStorage = () => {
    sessionStorage.removeItem("formData");
    sessionStorage.removeItem("idForm");
    sessionStorage.removeItem("cedula");
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (
    name: keyof MedicalEvaluationFormData,
    value: string,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    setIsSavingData(true);
    e.preventDefault();

    if (resolviendoIds) {
      toast.error("Resolviendo identificadores de paciente y médico...");
      return;
    }
    if (!ids.patientId || !ids.doctorId) {
      toast.error("No se pudo resolver el paciente o el médico.");
      setIsSavingData(false);
      return;
    }

    const payload = {
      medical_record_id: "1",
      msp_form_id: "e8609bdd-7edf-11f0-ba51-ca28c7cd5b59",
      patient_id: ids.patientId,
      doctor_id: ids.doctorId,
      data: JSON.stringify(formData),
      file_url: "",
    };

    let response;

    if (idForm) {
      response = await updateCompleteForm(idForm, payload);
    } else {
      response = await registerCompleteForm(payload);
    }

    setIsSavingData(false);

    if (response) {
      toast.success("Formulario de urgencias guardado");
      clearFormSessionStorage();
      handleCancel();
    } else
      toast.error(
        errorRegisterCompleteForm ||
          "Error al registrar el formulario de urgencias",
      );
  };

  const normalizeGender = (gender: string): string => {
    if (!gender) return "";

    const normalized = gender.toLowerCase().trim();

    if (normalized === "masculino" || normalized === "m") return "M";
    if (normalized === "femenino" || normalized === "f") return "F";

    return "";
  };

  useEffect(() => {
    if (resolvedOnceRef.current) return;
    resolvedOnceRef.current = true;

    (async () => {
      try {
        const action = sessionStorage.getItem("action");
        const patientDataStr = sessionStorage.getItem("patientData");
        const storedIdForm = sessionStorage.getItem("idForm"); // 👈 AGREGAR

        let doctorId: string | undefined =
          (user as any)?.id ??
          (() => {
            try {
              const raw = localStorage.getItem("userData");
              if (!raw) return undefined;
              const u = JSON.parse(raw);
              return u?.id;
            } catch {
              return undefined;
            }
          })();

        // SI ES "EDIT", NO LLAMAR A LA API
        if (storedIdForm || action === "edit") {
          const storedFormData = sessionStorage.getItem("formData");
          const storedPatientId = sessionStorage.getItem("patientId");

          if (storedFormData) {
            const parsedFormData = JSON.parse(storedFormData);
            setFormData(parsedFormData); // ⚠️ Usa setData() en MSP-014

            setIds({ patientId: storedPatientId, doctorId });
          }

          setResolviendoIds(false);
          return;
        }

        // SI ES "CREATE" Y HAY DATOS EN SESSIONSTORAGE, USARLOS
        if (action === "create" && patientDataStr) {
          try {
            const patientData = JSON.parse(patientDataStr);

            setIds({ patientId: patientData.id, doctorId });

            const nombres = patientData.nombres?.trim() || "";
            const partesNombre = nombres.split(" ");

            let firstName = "";
            let secondName = "";

            if (partesNombre.length >= 2) {
              firstName = partesNombre[0];
              secondName = partesNombre.slice(1).join(" ");
            } else if (partesNombre.length === 1) {
              firstName = partesNombre[0];
              secondName = "";
            }

            const apellidos = patientData.apellidos?.trim() || "";
            const partesApellido = apellidos.split(" ");

            let firstSurname = "";
            let secondSurname = "";

            if (partesApellido.length >= 2) {
              firstSurname = partesApellido[0];
              secondSurname = partesApellido.slice(1).join(" ");
            } else if (partesApellido.length === 1) {
              firstSurname = partesApellido[0];
              secondSurname = "";
            }

            setFormData((prev: any) => ({
              ...prev,
              firstName: firstName,
              secondName: secondName,
              firstSurname: firstSurname,
              secondSurname: secondSurname,
              idNumber: patientData.cedula,
              examDate: new Date().toISOString().split("T")[0],
              emissionDate: new Date().toISOString().split("T")[0],
              gender: normalizeGender(patientData.genero),
              cedula: prev.cedula || (patientData.cedula ?? ""),
              direccion: prev.direccion || (patientData.direccion ?? ""),
              patientPhone: prev.telefono || (patientData.telefono ?? ""),
              numero: prev.numero || "1",
              date:
                prev.fechaAtencion || new Date().toISOString().split("T")[0],
            }));

            setResolviendoIds(false);
            return;
          } catch (error) {
            console.error("Error al parsear datos de sessionStorage:", error);
          }
        }

        // SOLO SI NO HAY DATOS EN SESSIONSTORAGE, LLAMAR A LA API
        let patientId: string | undefined;
        if (cedulaInit || (formData && formData.idNumber)) {
          const paciente = await loadPatientByCedulaWithFormStats(
            cedulaInit || formData.idNumber,
            "MSP-081",
            doctorId ?? "",
          );
          patientId =
            paciente?.id ?? paciente?.data?.id ?? paciente?.patient?.id;

          if (paciente) {
            const nombres = paciente?.nombres?.trim() || "";
            const partesNombre = nombres.split(" ");

            let firstName = "";
            let secondName = "";

            if (partesNombre.length >= 2) {
              firstName = partesNombre[0];
              secondName = partesNombre.slice(1).join(" ");
            } else if (partesNombre.length === 1) {
              firstName = partesNombre[0];
              secondName = "";
            }

            const apellidos = paciente?.apellidos?.trim() || "";
            const partesApellido = apellidos.split(" ");

            let firstSurname = "";
            let secondSurname = "";

            if (partesApellido.length >= 2) {
              firstSurname = partesApellido[0];
              secondSurname = partesApellido.slice(1).join(" ");
            } else if (partesApellido.length === 1) {
              firstSurname = partesApellido[0];
              secondSurname = "";
            }

            setFormData((prev: any) => ({
              ...prev,
              firstName: firstName,
              secondName: secondName,
              firstSurname: firstSurname,
              secondSurname: secondSurname,
              idNumber: paciente?.cedula,
              examDate: new Date().toISOString().split("T")[0],
              emissionDate: new Date().toISOString().split("T")[0],
              gender: normalizeGender(paciente?.genero),
              cedula: prev.cedula || (paciente?.cedula ?? ""),
              direccion: prev.direccion || (paciente?.direccion ?? ""),
              patientPhone: prev.telefono || (paciente?.telefono ?? ""),
              numero:
                prev.numero ||
                (paciente.siguienteNumeroFormulario?.toString() ?? ""),
              date:
                prev.fechaAtencion || new Date().toISOString().split("T")[0],
            }));
          }
        }

        setIds({ patientId, doctorId });
      } catch (e) {
        console.error("No se pudieron resolver IDs", e);
        setIds({});
      } finally {
        setResolviendoIds(false);
      }
    })();
  }, []);

  const handleSaveAndExport = async () => {
    setIsSavingData(true);
    if (resolviendoIds) {
      toast.error("Resolviendo identificadores de paciente y médico…");
      return;
    }
    if (!ids.patientId || !ids.doctorId) {
      toast.error("No se pudo resolver el paciente o el médico.");
      setIsSavingData(false);
      return;
    }

    try {
      setIsExporting(true);

      const payload = {
        medical_record_id: "1",
        msp_form_id: "e8609bdd-7edf-11f0-ba51-ca28c7cd5b59",
        patient_id: ids.patientId,
        doctor_id: ids.doctorId,
        data: JSON.stringify(formData),
        file_url: "",
      };

      let response;

      if (idForm) {
        response = await updateCompleteForm(idForm, payload);
      } else {
        response = await registerCompleteForm(payload);
      }

      setIsSavingData(false);

      if (!response) {
        toast.error(
          errorRegisterCompleteForm ||
            "Error al registrar el formulario de urgencias",
        );
        return;
      }
      toast.success("Formulario de urgencias guardado");
      clearFormSessionStorage();
      handleCancel();

      await exportToExcel();
      toast.success("Excel descargado");
    } catch (err) {
      console.error(err);
      toast.error("Ocurrió un error al guardar o exportar");
    } finally {
      setIsExporting(false);
    }
  };

  const exportToExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Certificado Salud");

    const response = await fetch("/Epema.png");
    const buffer = await response.arrayBuffer();

    const imageId = workbook.addImage({
      buffer: buffer,
      extension: "png",
    });

    sheet.addImage(imageId, {
      tl: { col: 0, row: 0 },
      ext: { width: 120, height: 120 },
    });

    sheet.properties.defaultRowHeight = 22;

    sheet.columns = [
      { width: 25 },
      { width: 20 },
      { width: 25 },
      { width: 18 },
      { width: 20 },
      { width: 22 },
    ];

    const sectionStyle = {
      font: { bold: true, color: { argb: "000000" } },
      alignment: { horizontal: "left", vertical: "middle" },
      fill: { type: "pattern", pattern: "solid", fgColor: { argb: "CC99FF" } },
      border: {
        top: { style: "thin" },
        bottom: { style: "thin" },
        left: { style: "thin" },
        right: { style: "thin" },
      },
    };

    const labelStyle = {
      font: { bold: true, color: { argb: "000000" } },
      alignment: { horizontal: "center", vertical: "middle" },
      fill: { type: "pattern", pattern: "solid", fgColor: { argb: "C6EFCE" } },
      border: {
        top: { style: "thin" },
        bottom: { style: "thin" },
        left: { style: "thin" },
        right: { style: "thin" },
      },
    };

    const valueStyle = {
      font: { color: { argb: "000000" } },
      alignment: { horizontal: "center", vertical: "middle" },
      border: {
        top: { style: "thin" },
        bottom: { style: "thin" },
        left: { style: "thin" },
        right: { style: "thin" },
      },
    };

    const optionStyle = {
      alignment: { horizontal: "center", vertical: "middle" },
      fill: { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFFF" } },
      border: {
        top: { style: "thin" },
        bottom: { style: "thin" },
        left: { style: "thin" },
        right: { style: "thin" },
      },
    };

    sheet.mergeCells("A1:F1");
    sheet.getCell("A1").value =
      "EMPRESA PÚBLICA - EMPRESA MUNICIPAL MERCADO MAYORISTA AMBATO (EP-EMA)";
    sheet.getCell("A1").font = { bold: true, size: 14 };
    sheet.getCell("A1").alignment = {
      horizontal: "center",
      vertical: "middle",
    };

    sheet.mergeCells("A2:F2");
    sheet.getCell("A2").value =
      "Certificado de salud en el trabajo. SNS - MSP / Form. HCU 081 / 2019";
    sheet.getCell("A2").alignment = {
      horizontal: "center",
      vertical: "middle",
    };

    sheet.getRow(4).values = ["FORMULARIO N°", formData.numero];
    sheet.getCell("A4").style = labelStyle;
    sheet.getCell("B4").style = valueStyle;

    sheet.mergeCells("A6:F6");
    sheet.getCell("A6").value =
      "A. IDENTIFICACIÓN DE LA INSTITUCIÓN - EMPRESA Y USUARIO (A)";
    sheet.getCell("A6").style = sectionStyle;

    sheet.getRow(7).values = [
      "1. INSTITUCIÓN DEL SISTEMA O NOMBRE DE LA EMPRESA",
      "2. CÓDIGO CIIU",
      "3. ESTABLECIMIENTO DE SALUD - EMPRESA",
      "4. UNICÓDIGO",
      "5. PRIMER APELLIDO",
      "6. SEGUNDO APELLIDO",
    ];
    sheet.getRow(7).eachCell((c) => (c.style = labelStyle));

    sheet.getRow(8).values = [
      formData.institutionName,
      formData.ciuuCode,
      formData.healthEstablishment,
      formData.unicodigo,
      formData.firstSurname,
      formData.secondSurname,
    ];
    sheet.getRow(8).eachCell((c) => (c.style = valueStyle));

    sheet.getRow(9).values = [
      "7. PRIMER NOMBRE",
      "8. SEGUNDO NOMBRE",
      "9. SEXO",
      "10. CÉDULA DE IDENTIDAD",
      "11. FECHA DEL EXAMEN",
    ];
    sheet.getRow(9).eachCell((c) => (c.style = labelStyle));

    sheet.getRow(10).values = [
      formData.firstName,
      formData.secondName,
      formData.gender,
      formData.idNumber,
      formData.examDate,
    ];
    sheet.getRow(10).eachCell((c) => (c.style = valueStyle));

    sheet.mergeCells("A12:F12");
    sheet.getCell("A12").value = "B. DATOS GENERALES";
    sheet.getCell("A12").style = sectionStyle;

    sheet.getRow(13).values = ["1. FECHA DE EMISIÓN:", formData.emissionDate];
    sheet.getCell("A13").style = labelStyle;
    sheet.getCell("B13").style = valueStyle;

    sheet.getRow(14).values = [
      "2. EVALUACIÓN",
      "INGRESO",
      "PERIÓDICO",
      "REINTEGRO",
      "SALIDA",
    ];
    sheet.getRow(14).eachCell((c) => (c.style = labelStyle));

    sheet.getRow(15).values = [
      "",
      formData.evaluationType === "INGRESO" ? "[X]" : "[ ]",
      formData.evaluationType === "PERIÓDICO" ? "[X]" : "[ ]",
      formData.evaluationType === "REINTEGRO" ? "[X]" : "[ ]",
      formData.evaluationType === "SALIDA" ? "[X]" : "[ ]",
    ];
    sheet.getRow(15).eachCell((c) => (c.style = optionStyle));

    sheet.mergeCells("A17:F17");
    sheet.getCell("A17").value = "C. CONCEPTO PARA APTITUD LABORAL";
    sheet.getCell("A17").style = sectionStyle;

    sheet.getRow(18).values = [
      formData.aptitude === "APTO"
        ? "[X] APTO PARA EL CARGO"
        : "[ ] APTO PARA EL CARGO",
      formData.aptitude === "OBSERVACION"
        ? "[X] APTO EN OBSERVACIÓN"
        : "[ ] APTO EN OBSERVACIÓN",
      formData.aptitude === "RESTRICCIONES"
        ? "[X] APTO CON RESTRICCIONES"
        : "[ ] APTO CON RESTRICCIONES",
      formData.aptitude === "NO_APTO"
        ? "[X] NO APTO PARA EL CARGO"
        : "[ ] NO APTO PARA EL CARGO",
    ];
    sheet.getRow(18).eachCell((c) => (c.style = optionStyle));

    sheet.getRow(19).values = [
      "ENFERMEDADES GENERALES:",
      formData.generalDiseases,
    ];
    sheet.getCell("A19").style = labelStyle;
    sheet.getCell("B19").style = valueStyle;

    sheet.mergeCells("A21:F21");
    sheet.getCell("A21").value =
      "D. CONDICIONES DE SALUD AL MOMENTO DEL RETIRO";
    sheet.getCell("A21").style = sectionStyle;

    sheet.getRow(22).values = [
      "Después de la valoración médica ocupacional se certifica condiciones de salud al momento del retiro",
      formData.retirementHealth === "SATISFACTORIO"
        ? "[X] SATISFACTORIO"
        : "[ ] SATISFACTORIO",
      formData.retirementHealth === "NO_SATISFACTORIO"
        ? "[X] NO SATISFACTORIO"
        : "[ ] NO SATISFACTORIO",
    ];
    sheet.getRow(22).eachCell((c) => (c.style = valueStyle));

    sheet.getRow(23).values = [
      "OBSERVACIONES:",
      formData.retirementObservations,
    ];
    sheet.getCell("A23").style = labelStyle;
    sheet.getCell("B23").style = valueStyle;

    sheet.mergeCells("A25:F25");
    sheet.getCell("A25").value = "E. RECOMENDACIONES";
    sheet.getCell("A25").style = sectionStyle;

    sheet.getRow(26).values = [formData.recommendations];
    sheet.getCell("A26").style = valueStyle;

    sheet.getRow(27).values = [
      "La presente certificación se expide con base en la historia ocupacional del trabajador, la cual tiene carácter de confidencial",
    ];
    sheet.mergeCells("A27:F27");
    sheet.getCell("A27").style = valueStyle;

    sheet.mergeCells("A29:F29");
    sheet.getCell("A29").value = "F. DATOS DEL PROFESIONAL";
    sheet.getCell("A29").style = sectionStyle;

    sheet.getRow(30).values = [
      "1. NOMBRE Y APELLIDO",
      formData.professionalName,
      "2. CÓDIGO",
      formData.professionalCode,
      "3. FIRMA Y SELLO",
      "FIRMA TRABAJADOR",
    ];
    sheet.getRow(30).eachCell((c, i) => {
      c.style = i % 2 === 1 ? labelStyle : valueStyle;
    });

    const bufferExcel = await workbook.xlsx.writeBuffer();
    const blob = new Blob([bufferExcel], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "certificado_salud.xlsx";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const router = Rout();

  const handleCancel = () => {
    clearFormSessionStorage();
    router.back();
  };

  const FullscreenLoadingOverlay = ({ message }: { message: string }) => (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-white/70 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-3 px-6 py-5 rounded-2xl border border-medical-gray-200 bg-white shadow-medical">
        <Loader2 className="w-8 h-8 animate-spin text-medical-blue" />
        <p className="text-sm text-medical-gray-700 font-medium">{message}</p>
        <p className="text-xs text-medical-gray-500">
          No cierres esta ventana, estamos guardando los datos…
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-100 p-4">
      <div className="max-w-6xl mx-auto">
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
            <div className="w-full md:w-auto md:text-right">
              <Label className="text-gray-700 font-medium">FORMULARIO N°</Label>
              <Input
                value={formData.numero}
                onChange={(e) =>
                  setFormData((p: any) => ({ ...p, numero: e.target.value }))
                }
                className="mt-1 w-full sm:w-40 md:w-28 border-gray-300 focus:border-green-500 text-center"
              />
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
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
              disabled={isLoading || resolviendoIds}
              className="bg-blue-700 hover:bg-blue-600 text-white px-8 py-3 shadow-md"
            >
              <Save className="w-5 h-5 mr-2" />
              Guardar Formulario
            </Button>
            <Button
              type="button"
              onClick={handleSaveAndExport}
              disabled={isLoading || resolviendoIds || isExporting}
              className="bg-green-700 hover:bg-green-600 text-white px-8 py-3 shadow-md"
            >
              <Download className="w-5 h-5 mr-2" />
              Guardar y Exportar a Excel
            </Button>

            <Button
              type="button"
              onClick={handleCancel}
              disabled={isLoading || resolviendoIds || isExporting}
              className="bg-red-600 hover:bg-red-600 text-white px-6 py-3 shadow-md w-full md:w-auto disabled:opacity-60"
            >
              <Ban className="w-5 h-5 mr-2" />
              Cancelar
            </Button>
          </div>
        </form>
      </div>
      {isSavingData && (
        <FullscreenLoadingOverlay message="Guardado información…" />
      )}
      <Toaster richColors position="top-right" />
    </div>
  );
}
