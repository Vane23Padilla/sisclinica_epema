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
import { FileText, Save, Download, Loader2, Ban } from "lucide-react";
import { FaTooth } from "react-icons/fa";
import ExcelJS from "exceljs";
import { usePatients } from "@/src/presentation/hooks/usePatients";
import { useParams, useSearchParams } from "next/navigation";
import { useCompleteForms } from "@/src/presentation/hooks/useCompleteForms";
import { useAuth } from "@/src/presentation/hooks/useAuth";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { useRouter as Rout } from "next/navigation";

interface CombinedRadiologyFormData {
  // A. DATOS GENERALES (View 1 + View 2)
  patientName: string;
  age: string;
  patientPhone: string;
  date: string;
  doctor: string;
  professional: string;
  doctorPhone: string;
  clinic: string;
  clinicPhone: string;
  numero: string;

  // B. RADIOGRAFÍA INTRAORAL (View 1)
  radiographyType: string;

  // Dientes - Radiografía Intraoral
  tooth18: boolean;
  tooth17: boolean;
  tooth16: boolean;
  tooth15: boolean;
  tooth14: boolean;
  tooth13: boolean;
  tooth12: boolean;
  tooth11: boolean;
  tooth21: boolean;
  tooth22: boolean;
  tooth23: boolean;
  tooth24: boolean;
  tooth25: boolean;
  tooth26: boolean;
  tooth27: boolean;
  tooth28: boolean;

  tooth48: boolean;
  tooth47: boolean;
  tooth46: boolean;
  tooth45: boolean;
  tooth44: boolean;
  tooth43: boolean;
  tooth42: boolean;
  tooth41: boolean;
  tooth31: boolean;
  tooth32: boolean;
  tooth33: boolean;
  tooth34: boolean;
  tooth35: boolean;
  tooth36: boolean;
  tooth37: boolean;
  tooth38: boolean;

  tooth55: boolean;
  tooth54: boolean;
  tooth53: boolean;
  tooth52: boolean;
  tooth51: boolean;
  tooth61: boolean;
  tooth62: boolean;
  tooth63: boolean;
  tooth64: boolean;
  tooth65: boolean;

  tooth85: boolean;
  tooth84: boolean;
  tooth83: boolean;
  tooth82: boolean;
  tooth81: boolean;
  tooth71: boolean;
  tooth72: boolean;
  tooth73: boolean;
  tooth74: boolean;
  tooth75: boolean;

  // Tipos de radiografía intraoral
  periapical: boolean;
  biteWing: boolean;
  serial: boolean;
  tomographicPeriapical: boolean;

  // C. RADIOGRAFÍAS ODONTOLÓGICAS (View 2) - ÚNICA SECCIÓN PARA RADIOGRAFÍA EXTRAORAL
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

  // D. OTROS SERVICIOS (View 2)
  acetateSplint: boolean;
  whiteningTray: boolean;
  studyModels: boolean;
  extraoralIntraoralPhotos: boolean;
}

export default function CombinedRadiologyForm() {
  const router = Rout();
  const searchParams = useSearchParams(); //
  const params = useParams<{ codigo?: string; cedula?: string }>();
  const [ids, setIds] = useState<{ patientId?: string; doctorId?: string }>({});
  const [resolviendoIds, setResolviendoIds] = useState(true);
  const fetchedRef = useRef(false);
  const [isSavingData, setIsSavingData] = useState(false);

  const { loadPatientByCedula, loadPatient, loadPatientByCedulaWithFormStats } =
    usePatients();
  const {
    isLoading,
    error: errorRegisterCompleteForm,
    registerCompleteForm,
    updateCompleteForm,
  } = useCompleteForms();

  const [isExporting, setIsExporting] = useState(false);
  const { user } = useAuth?.() ?? { user: null };
  const [cedula] = useState<string>(() => {
    return searchParams?.get("cedula") || (params as any)?.cedula || "";
  });
  const [formData, setFormData] = useState<CombinedRadiologyFormData>({
    // A. DATOS GENERALES
    patientName: "",
    age: "",
    patientPhone: "",
    date: "",
    doctor: "Mayra Cajamarca Moyolema",
    professional: "",
    doctorPhone: "0997629854",
    clinic: "Departamento Médico EP-EMA",
    clinicPhone: "032406940",
    numero: "",

    // B. RADIOGRAFÍA INTRAORAL
    radiographyType: "",

    // Dientes - inicialmente todos en false
    tooth18: false,
    tooth17: false,
    tooth16: false,
    tooth15: false,
    tooth14: false,
    tooth13: false,
    tooth12: false,
    tooth11: false,
    tooth21: false,
    tooth22: false,
    tooth23: false,
    tooth24: false,
    tooth25: false,
    tooth26: false,
    tooth27: false,
    tooth28: false,

    tooth48: false,
    tooth47: false,
    tooth46: false,
    tooth45: false,
    tooth44: false,
    tooth43: false,
    tooth42: false,
    tooth41: false,
    tooth31: false,
    tooth32: false,
    tooth33: false,
    tooth34: false,
    tooth35: false,
    tooth36: false,
    tooth37: false,
    tooth38: false,

    tooth55: false,
    tooth54: false,
    tooth53: false,
    tooth52: false,
    tooth51: false,
    tooth61: false,
    tooth62: false,
    tooth63: false,
    tooth64: false,
    tooth65: false,

    tooth85: false,
    tooth84: false,
    tooth83: false,
    tooth82: false,
    tooth81: false,
    tooth71: false,
    tooth72: false,
    tooth73: false,
    tooth74: false,
    tooth75: false,

    // Tipos de radiografía intraoral
    periapical: false,
    biteWing: false,
    serial: false,
    tomographicPeriapical: false,

    // C. RADIOGRAFÍAS ODONTOLÓGICAS (View 2) - ÚNICA SECCIÓN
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

    // D. OTROS SERVICIOS
    acetateSplint: false,
    whiteningTray: false,
    studyModels: false,
    extraoralIntraoralPhotos: false,
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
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

  const handleSelectChange = (
    name: keyof CombinedRadiologyFormData,
    value: string,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  const handleCancel = () => {
    clearFormSessionStorage();
    router.back();
  };

  /************************************************** */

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
      msp_form_id: "a00db45e-b356-1b43-b0bd-bb154879e994",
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

      // 1) Guardar en backend
      const payload = {
        medical_record_id: "1",
        msp_form_id: "a00db45e-b356-1b43-b0bd-bb154879e994",
        patient_id: ids.patientId,
        doctor_id: ids.doctorId,
        data: JSON.stringify(formData),
        file_url: "", // si luego quieres enviar el Excel en base64, aquí lo pones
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
        return; // si falla el guardado, no descargamos
      }
      toast.success("Formulario de urgencias guardado");
      clearFormSessionStorage();
      handleCancel();
      // 2) Descargar Excel
      await exportToExcel();
      toast.success("Excel descargado");
    } catch (err) {
      console.error(err);
      toast.error("Ocurrió un error al guardar o exportar");
    } finally {
      setIsExporting(false);
    }
  };

  async function exportToExcel() {
    try {
      // Intentar cargar el archivo Excel existente (usando el primer template)
      const response = await fetch("/RX.xlsx");

      if (!response.ok) {
        throw new Error(
          `Error al cargar el archivo: ${response.status} ${response.statusText}`,
        );
      }

      const arrayBuffer = await response.arrayBuffer();

      if (!arrayBuffer || arrayBuffer.byteLength === 0) {
        throw new Error(
          "El archivo Excel está vacío o no se pudo cargar correctamente",
        );
      }

      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(arrayBuffer);

      const worksheet = workbook.getWorksheet(1);

      if (!worksheet) {
        throw new Error(
          "No se encontró la hoja de trabajo en el archivo Excel",
        );
      }

      // A. DATOS GENERALES (View 1)
      worksheet.getCell("A4").value = formData.patientName || "";
      worksheet.getCell("F4").value = formData.age || "";
      worksheet.getCell("M4").value = formData.patientPhone || "";
      worksheet.getCell("U4").value = formData.date || "";
      worksheet.getCell("A6").value = formData.doctor || "";
      worksheet.getCell("F6").value = formData.doctorPhone || "";
      worksheet.getCell("M6").value = formData.clinic || "";
      worksheet.getCell("U6").value = formData.clinicPhone || "";

      // B. RADIOGRAFÍA INTRAORAL
      if (formData.radiographyType === "Digital") {
        worksheet.getCell("D10").value = "X";
        worksheet.getCell("I10").value = "";
      } else if (formData.radiographyType === "Convencional") {
        worksheet.getCell("D10").value = "";
        worksheet.getCell("I10").value = "X";
      }

      // Dientes - Arcada Superior Adulta
      worksheet.getCell("B13").value = formData.tooth18 ? "X" : "";
      worksheet.getCell("C13").value = formData.tooth17 ? "X" : "";
      worksheet.getCell("E13").value = formData.tooth16 ? "X" : "";
      worksheet.getCell("F13").value = formData.tooth15 ? "X" : "";
      worksheet.getCell("G13").value = formData.tooth14 ? "X" : "";
      worksheet.getCell("I13").value = formData.tooth13 ? "X" : "";
      worksheet.getCell("J13").value = formData.tooth12 ? "X" : "";
      worksheet.getCell("L13").value = formData.tooth11 ? "X" : "";
      worksheet.getCell("N13").value = formData.tooth21 ? "X" : "";
      worksheet.getCell("P13").value = formData.tooth22 ? "X" : "";
      worksheet.getCell("R13").value = formData.tooth23 ? "X" : "";
      worksheet.getCell("S13").value = formData.tooth24 ? "X" : "";
      worksheet.getCell("T13").value = formData.tooth25 ? "X" : "";
      worksheet.getCell("V13").value = formData.tooth26 ? "X" : "";
      worksheet.getCell("W13").value = formData.tooth27 ? "X" : "";
      worksheet.getCell("X13").value = formData.tooth28 ? "X" : "";

      // Arcada Inferior Adulta
      worksheet.getCell("B15").value = formData.tooth48 ? "X" : "";
      worksheet.getCell("C15").value = formData.tooth47 ? "X" : "";
      worksheet.getCell("E15").value = formData.tooth46 ? "X" : "";
      worksheet.getCell("F15").value = formData.tooth45 ? "X" : "";
      worksheet.getCell("G15").value = formData.tooth44 ? "X" : "";
      worksheet.getCell("I15").value = formData.tooth43 ? "X" : "";
      worksheet.getCell("J15").value = formData.tooth42 ? "X" : "";
      worksheet.getCell("L15").value = formData.tooth41 ? "X" : "";
      worksheet.getCell("N15").value = formData.tooth31 ? "X" : "";
      worksheet.getCell("P15").value = formData.tooth32 ? "X" : "";
      worksheet.getCell("R15").value = formData.tooth33 ? "X" : "";
      worksheet.getCell("S15").value = formData.tooth34 ? "X" : "";
      worksheet.getCell("T15").value = formData.tooth35 ? "X" : "";
      worksheet.getCell("V15").value = formData.tooth36 ? "X" : "";
      worksheet.getCell("W15").value = formData.tooth37 ? "X" : "";
      worksheet.getCell("X15").value = formData.tooth38 ? "X" : "";

      // Arcada Superior Infantil
      worksheet.getCell("F17").value = formData.tooth55 ? "X" : "";
      worksheet.getCell("G17").value = formData.tooth54 ? "X" : "";
      worksheet.getCell("I17").value = formData.tooth53 ? "X" : "";
      worksheet.getCell("J17").value = formData.tooth52 ? "X" : "";
      worksheet.getCell("L17").value = formData.tooth51 ? "X" : "";
      worksheet.getCell("N17").value = formData.tooth61 ? "X" : "";
      worksheet.getCell("P17").value = formData.tooth62 ? "X" : "";
      worksheet.getCell("R17").value = formData.tooth63 ? "X" : "";
      worksheet.getCell("S17").value = formData.tooth64 ? "X" : "";
      worksheet.getCell("T17").value = formData.tooth65 ? "X" : "";

      // Arcada Inferior Infantil
      worksheet.getCell("F19").value = formData.tooth85 ? "X" : "";
      worksheet.getCell("G19").value = formData.tooth84 ? "X" : "";
      worksheet.getCell("I19").value = formData.tooth83 ? "X" : "";
      worksheet.getCell("J19").value = formData.tooth82 ? "X" : "";
      worksheet.getCell("L19").value = formData.tooth81 ? "X" : "";
      worksheet.getCell("N19").value = formData.tooth71 ? "X" : "";
      worksheet.getCell("P19").value = formData.tooth72 ? "X" : "";
      worksheet.getCell("R19").value = formData.tooth73 ? "X" : "";
      worksheet.getCell("S19").value = formData.tooth74 ? "X" : "";
      worksheet.getCell("T19").value = formData.tooth75 ? "X" : "";

      // Tipos de radiografía intraoral
      worksheet.getCell("D21").value = formData.periapical ? "X" : "";
      worksheet.getCell("H21").value = formData.biteWing ? "X" : "";
      worksheet.getCell("L21").value = formData.serial ? "X" : "";
      worksheet.getCell("Q21").value = formData.tomographicPeriapical
        ? "X"
        : "";

      // C. RADIOGRAFÍAS ODONTOLÓGICAS - A partir de A8
      // Primera fila
      worksheet.getCell("A26").value = formData.panoramicMaxillary ? "X" : "";
      worksheet.getCell("D27").value = formData.panoramicSpecial ? "Si" : "No";
      worksheet.getCell("F26").value = formData.lateralCranial ? "X" : "";
      worksheet.getCell("R26").value = formData.cephalometricStudy ? "X" : "";

      // Segunda fila
      worksheet.getCell("A29").value = formData.atmOpenClosed ? "X" : "";
      worksheet.getCell("F29").value = formData.paranasalSinuses ? "X" : "";
      worksheet.getCell("A33").value = formData.axialOcclusal ? "X" : "";

      // Tercera fila
      worksheet.getCell("N29").value = formData.anteroposterior ? "X" : "";
      worksheet.getCell("T29").value = formData.posteriorAnterior ? "X" : "";
      worksheet.getCell("N31").value = formData.bitewing ? "X" : "";

      // Cuarta fila - Periapicales
      worksheet.getCell("A31").value = formData.periapicalConventional
        ? "X"
        : "";
      worksheet.getCell("E31").value =
        formData.periapicalConventionalNumber || "";
      worksheet.getCell("F31").value = formData.periapicalDigital ? "X" : "";
      worksheet.getCell("M31").value = formData.periapicalDigitalNumber || "";

      // Quinta fila
      worksheet.getCell("N33").value = formData.orthodontics ? "X" : "";
      worksheet.getCell("T31").value = formData.carpalHand ? "X" : "";

      // D. OTROS SERVICIOS
      worksheet.getCell("A37").value = formData.acetateSplint ? "X" : "";
      worksheet.getCell("F37").value = formData.whiteningTray ? "X" : "";
      worksheet.getCell("N37").value = formData.studyModels ? "X" : "";
      worksheet.getCell("T37").value = formData.extraoralIntraoralPhotos
        ? "X"
        : "";
      worksheet.getCell("C1").value = formData.numero;

      // Generar y descargar el archivo
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Registro_Radiologico_Completo_${
        formData.patientName || "paciente"
      }.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error al exportar a Excel:", error);
      alert(
        `Error: ${error.message}. Verifica que el archivo RX.xlsx esté en la carpeta public.`,
      );
    }
  }

  const calculateAge = (birthDate: string): string => {
    if (!birthDate) return "";

    const today = new Date();
    const birth = new Date(birthDate);

    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();

    // Ajustar si aún no ha pasado el mes de cumpleaños este año
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birth.getDate())
    ) {
      age--;
    }

    return age.toString();
  };
  const [idForm, setIdFrom] = useState("");
  const [cedulaInit] = useState<string>(
    () => searchParams?.get("cedula") || (params as any)?.cedula || "",
  );
  const resolvedOnceRef = useRef(false);

  const clearFormSessionStorage = () => {
    sessionStorage.removeItem("formData");
    sessionStorage.removeItem("idForm");
    sessionStorage.removeItem("cedula");
  };

  useEffect(() => {
    if (resolvedOnceRef.current) return;
    resolvedOnceRef.current = true;

    (async () => {
      try {
        if (typeof window !== "undefined") {
          const action = sessionStorage.getItem("action");
          const storedFormData = sessionStorage.getItem("formData");
          const storedIdForm = sessionStorage.getItem("idForm");
          const patientDataStr = sessionStorage.getItem("patientData");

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
            const storedPatientId = sessionStorage.getItem("patientId");

            if (storedFormData && storedIdForm) {
              const parsedFormData = JSON.parse(storedFormData);
              setFormData((prev: any) => ({
                ...prev,
                ...parsedFormData,
              }));
              setIdFrom(storedIdForm);

              setIds({ patientId: storedPatientId, doctorId });

              // Limpiar sessionStorage después de cargar
              sessionStorage.removeItem("formData");
              sessionStorage.removeItem("idForm");
            }

            setResolviendoIds(false);
            return;
          }

          // SI ES "CREATE" Y HAY DATOS EN SESSIONSTORAGE, USARLOS
          if (action === "create" && patientDataStr) {
            try {
              const patientData = JSON.parse(patientDataStr);

              setIds({ patientId: patientData.id, doctorId });

              setFormData((prev: any) => ({
                ...prev,
                patientName: patientData.nombres + " " + patientData.apellidos,
                cedula: prev.cedula || (patientData.cedula ?? ""),
                age: calculateAge(patientData.fechaNacimiento ?? ""),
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
          if (cedulaInit) {
            const paciente = await loadPatientByCedulaWithFormStats(
              cedulaInit,
              "RadX",
              doctorId ?? "",
            );
            const doctor = await loadPatient(doctorId || "");
            patientId =
              paciente?.id ?? paciente?.data?.id ?? paciente?.patient?.id;

            if (paciente) {
              setFormData((prev: any) => ({
                ...prev,
                patientName: paciente?.nombres + " " + paciente?.apellidos,
                cedula: prev.cedula || (paciente?.cedula ?? ""),
                age: calculateAge(paciente?.fechaNacimiento ?? ""),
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
        }
      } catch (e) {
        console.error("No se pudieron resolver IDs", e);
        setIds({});
      } finally {
        setResolviendoIds(false);
      }
    })();
  }, []);

  const renderToothGrid = (teeth: string[], title: string) => (
    <div className="mb-6">
      <h3 className="text-lg font-semibold mb-3 text-gray-700">{title}</h3>
      <div className="grid grid-cols-8 gap-2">
        {teeth.map((tooth) => (
          <div key={tooth} className="flex flex-col items-center">
            <label className="text-sm text-gray-600 mb-1 flex items-center justify-center">
              <FaTooth className="w-4 h-4 mr-1 text-blue-600" />
              {tooth}
            </label>
            <input
              type="checkbox"
              name={`tooth${tooth}`}
              checked={
                formData[
                  `tooth${tooth}` as keyof CombinedRadiologyFormData
                ] as boolean
              }
              onChange={handleChange}
              className="w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
            />
          </div>
        ))}
      </div>
    </div>
  );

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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white/95 backdrop-blur-sm shadow-md border-b border-gray-200 rounded-lg mb-6 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-700 to-blue-500 rounded-full flex items-center justify-center shadow-md">
                <FileText className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-700 to-blue-500 bg-clip-text text-transparent">
                  Formulario Completo de Registro Radiológico Odontológico
                </h1>
                <p className="text-sm text-gray-600 font-medium">
                  Complete todos los campos requeridos para el registro
                  radiológico completo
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
          {/* SECCIÓN A: DATOS GENERALES */}
          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-blue-100 to-cyan-100 border-b border-gray-200">
              <CardTitle className="text-blue-800">
                A. DATOS GENERALES
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  <Label className="text-gray-700 font-medium">2. EDAD</Label>
                  <Input
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleChange}
                    className="border-gray-300 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    3. TELÉFONO PACIENTE
                  </Label>
                  <Input
                    type="text"
                    name="patientPhone"
                    value={formData.patientPhone}
                    onChange={handleChange}
                    className="border-gray-300 focus:border-blue-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">4. FECHA</Label>
                  <Input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    className="border-gray-300 focus:border-blue-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">5. DOCTOR</Label>
                  <Input
                    type="text"
                    name="doctor"
                    value={formData.doctor}
                    onChange={handleChange}
                    className="border-gray-300 focus:border-blue-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    6. TELÉFONO DOCTOR
                  </Label>
                  <Input
                    type="text"
                    name="doctorPhone"
                    value={formData.doctorPhone}
                    onChange={handleChange}
                    className="border-gray-300 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    7. CLÍNICA
                  </Label>
                  <Input
                    type="text"
                    name="clinic"
                    value={formData.clinic}
                    onChange={handleChange}
                    className="border-gray-300 focus:border-blue-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    8. TELÉFONO CLINICA
                  </Label>
                  <Input
                    type="text"
                    name="clinicPhone"
                    value={formData.clinicPhone}
                    onChange={handleChange}
                    className="border-gray-300 focus:border-blue-500"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* SECCIÓN B: RADIOGRAFÍA INTRAORAL */}
          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-blue-100 to-cyan-100 border-b border-gray-200">
              <CardTitle className="text-blue-800 flex items-center">
                B. RADIOGRAFÍA INTRAORAL
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2 mb-6">
                <Label className="text-gray-700 font-medium flex items-center">
                  TIPO DE RADIOGRAFÍA
                </Label>
                <Select
                  value={formData.radiographyType}
                  onValueChange={(value) =>
                    handleSelectChange("radiographyType", value)
                  }
                >
                  <SelectTrigger className="border-gray-300 focus:border-blue-500">
                    <SelectValue placeholder="Seleccione tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Digital">Digital</SelectItem>
                    <SelectItem value="Convencional">Convencional</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Cuadrícula de dientes adultos superiores */}
              {renderToothGrid(
                [
                  "18",
                  "17",
                  "16",
                  "15",
                  "14",
                  "13",
                  "12",
                  "11",
                  "21",
                  "22",
                  "23",
                  "24",
                  "25",
                  "26",
                  "27",
                  "28",
                ],
                "Arcada Superior Adulta",
              )}

              {/* Cuadrícula de dientes adultos inferiores */}
              {renderToothGrid(
                [
                  "48",
                  "47",
                  "46",
                  "45",
                  "44",
                  "43",
                  "42",
                  "41",
                  "31",
                  "32",
                  "33",
                  "34",
                  "35",
                  "36",
                  "37",
                  "38",
                ],
                "Arcada Inferior Adulta",
              )}

              {/* Cuadrícula de dientes infantiles superiores */}
              {renderToothGrid(
                ["55", "54", "53", "52", "51", "61", "62", "63", "64", "65"],
                "Arcada Superior Infantil",
              )}

              {/* Cuadrícula de dientes infantiles inferiores */}
              {renderToothGrid(
                ["85", "84", "83", "82", "81", "71", "72", "73", "74", "75"],
                "Arcada Inferior Infantil",
              )}

              <div className="space-y-4 mt-6">
                <h3 className="text-lg font-semibold text-gray-700 flex items-center">
                  TIPOS DE RADIOGRAFÍA INTRAORAL
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="periapical"
                      name="periapical"
                      checked={formData.periapical}
                      onChange={handleChange}
                      className="text-blue-500 focus:ring-blue-500"
                    />
                    <Label
                      htmlFor="periapical"
                      className="text-gray-700 font-medium cursor-pointer flex items-center"
                    >
                      <FaTooth className="w-4 h-4 mr-1 text-blue-600" />
                      RX Periapical
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="biteWing"
                      name="biteWing"
                      checked={formData.biteWing}
                      onChange={handleChange}
                      className="text-blue-500 focus:ring-blue-500"
                    />
                    <Label
                      htmlFor="biteWing"
                      className="text-gray-700 font-medium cursor-pointer flex items-center"
                    >
                      <FaTooth className="w-4 h-4 mr-1 text-blue-600" />
                      RX Bite Wing
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="serial"
                      name="serial"
                      checked={formData.serial}
                      onChange={handleChange}
                      className="text-blue-500 focus:ring-blue-500"
                    />
                    <Label
                      htmlFor="serial"
                      className="text-gray-700 font-medium cursor-pointer flex items-center"
                    >
                      <FaTooth className="w-4 h-4 mr-1 text-blue-600" />
                      RX Seriada
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="tomographicPeriapical"
                      name="tomographicPeriapical"
                      checked={formData.tomographicPeriapical}
                      onChange={handleChange}
                      className="text-blue-500 focus:ring-blue-500"
                    />
                    <Label
                      htmlFor="tomographicPeriapical"
                      className="text-gray-700 font-medium cursor-pointer flex items-center"
                    >
                      <FaTooth className="w-4 h-4 mr-1 text-blue-600" />
                      RX Tomográfica Periapical
                    </Label>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* SECCIÓN D: RADIOGRAFÍAS ODONTOLÓGICAS (View 2) - ÚNICA SECCIÓN PARA EXTRAORAL */}
          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-blue-100 to-cyan-100 border-b border-gray-200">
              <CardTitle className="text-blue-800">
                C. RADIOGRAFÍAS ODONTOLÓGICAS
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              {/* Primera fila */}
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
                    <Label
                      htmlFor="panoramicMaxillary"
                      className="text-gray-700 font-medium cursor-pointer"
                    >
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
                    <Label
                      htmlFor="panoramicSpecial"
                      className="text-gray-600 text-sm cursor-pointer"
                    >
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
                  <Label
                    htmlFor="lateralCranial"
                    className="text-gray-700 font-medium cursor-pointer"
                  >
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
                  <Label
                    htmlFor="cephalometricStudy"
                    className="text-gray-700 font-medium cursor-pointer"
                  >
                    ESTUDIO Y ANÁLISIS CEFALOMÉTRICO
                  </Label>
                </div>
              </div>

              {/* Segunda fila */}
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
                  <Label
                    htmlFor="atmOpenClosed"
                    className="text-gray-700 font-medium cursor-pointer"
                  >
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
                  <Label
                    htmlFor="paranasalSinuses"
                    className="text-gray-700 font-medium cursor-pointer"
                  >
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
                  <Label
                    htmlFor="axialOcclusal"
                    className="text-gray-700 font-medium cursor-pointer"
                  >
                    AXIAL U OCULSAL
                  </Label>
                </div>
              </div>

              {/* Tercera fila */}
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
                  <Label
                    htmlFor="anteroposterior"
                    className="text-gray-700 font-medium cursor-pointer"
                  >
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
                  <Label
                    htmlFor="posteriorAnterior"
                    className="text-gray-700 font-medium cursor-pointer"
                  >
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
                  <Label
                    htmlFor="bitewing"
                    className="text-gray-700 font-medium cursor-pointer"
                  >
                    BITÉWING O ALETA DE MORDIDA
                  </Label>
                </div>
              </div>

              {/* Cuarta fila - Periapicales */}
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
                    <Label
                      htmlFor="periapicalConventional"
                      className="text-gray-700 font-medium cursor-pointer"
                    >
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
                    <Label
                      htmlFor="periapicalDigital"
                      className="text-gray-700 font-medium cursor-pointer"
                    >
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

              {/* Quinta fila */}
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
                  <Label
                    htmlFor="orthodontics"
                    className="text-gray-700 font-medium cursor-pointer"
                  >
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
                  <Label
                    htmlFor="carpalHand"
                    className="text-gray-700 font-medium cursor-pointer"
                  >
                    CARPAL O DE MANO
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* SECCIÓN E: OTROS SERVICIOS */}
          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-blue-100 to-cyan-100 border-b border-gray-200">
              <CardTitle className="text-blue-800">
                D. OTROS SERVICIOS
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
                  <Label
                    htmlFor="acetateSplint"
                    className="text-gray-700 font-medium cursor-pointer"
                  >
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
                  <Label
                    htmlFor="whiteningTray"
                    className="text-gray-700 font-medium cursor-pointer"
                  >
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
                  <Label
                    htmlFor="studyModels"
                    className="text-gray-700 font-medium cursor-pointer"
                  >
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
                  <Label
                    htmlFor="extraoralIntraoralPhotos"
                    className="text-gray-700 font-medium cursor-pointer"
                  >
                    FOTOGRAFÍAS EXTRAORALES E INTRAORALES
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-center gap-4 mt-8">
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
