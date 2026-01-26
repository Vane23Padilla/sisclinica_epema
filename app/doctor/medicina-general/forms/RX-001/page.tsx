"use client";

import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Save, Download, Ban, Loader2 } from "lucide-react";
import ExcelJS from "exceljs";
import { useSearchParams, useParams } from "next/navigation";
import { useCompleteForms } from "@/src/presentation/hooks/useCompleteForms";
import { usePatients } from "@/src/presentation/hooks/usePatients";
import { useAuth } from "@/src/presentation/hooks/useAuth";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { useRouter as Rout } from "next/navigation";

interface RadiologyFormData {
  patientName: string;
  age: string;
  patientPhone: string;
  date: string;
  doctor: string;
  doctorPhone: string;
  clinic: string;
  clinicPhone: string;
  numero: string;

  craneoSimple3D: boolean;
  craneoSimpleContrastado3D: boolean;
  fosaPosterior: boolean;
  oidosPenascos3D: boolean;
  orbitas: boolean;
  macizoFacial: boolean;
  senosParanasales3D4D: boolean;
  cuelloSimpleContrastado3D4D: boolean;
  cuelloSimple3D: boolean;
  toraxSimpleContrastado: boolean;
  toraxSimple: boolean;
  abdomenSimpleContrastado: boolean;
  abdomenSimple: boolean;
  abdomenPelvisSimpleContrastado: boolean;
  pelvisSimple: boolean;
  pelvisSimpleContrastado: boolean;
  angiotacCerebral3D: boolean;
  angiotacAbdominal: boolean;
  angiotacCuello: boolean;
  angiotacMiembros: boolean;
  columnaCervical: boolean;
  columnaDorsal: boolean;
  columnaLumbar3D: boolean;
  estudioHerniaDisco: boolean;
  urotacSimple3D: boolean;
  urotacSimpleContrastado: boolean;
  enteroTac: boolean;

  esofagograma: boolean;
  serieGastroDuodenal: boolean;
  transitoIntestinal: boolean;
  colonPorEnema: boolean;
  colangiografiaTranKehr: boolean;
  histerosalpingografia: boolean;
  fistulografia: boolean;
  sialografia: boolean;
  mamografia: boolean;

  controlEmbarazoPrimerTrimestre: boolean;
  ecoObstetricoMorfologico: boolean;
  ecoObstetricoFlujometriaDoppler: boolean;
  ecoObstetricoEstructural: boolean;
  ecoObstetricoPerfilBiofisico: boolean;
  ecoTransvaginal: boolean;
  ecoAbdominal: boolean;
  ecoPelvico: boolean;
  ecoRinonesViasUrinarias: boolean;
  ecoRenalProstatico: boolean;
  ecoTiroides: boolean;
  ecoOrbitas: boolean;
  ecoMamario: boolean;
  ecoTesticular: boolean;
  ecoTransfontanelar: boolean;
  ecoPiloro: boolean;

  ecoHombro: boolean;
  ecoCodo: boolean;
  ecoPuñoMano: boolean;
  ecoCaderaNino: boolean;
  ecoCaderaAdulto: boolean;
  ecoMuscular: boolean;
  ecoRodilla: boolean;
  ecoTendonAquiles: boolean;
  ecoArcoPlantar: boolean;

  ecoDopplerVenosoMI: boolean;
  ladoVenosoMI: string;
  ecoDopplerArterialMI: boolean;
  ladoArterialMI: string;
  ecoDopplerCarotidas: boolean;
  ecoDopplerMiembroSuperior: boolean;
  ladoMiembroSuperior: string;
  ecoDopplerPortal: boolean;
  ecoDopplerArteriasRenales: boolean;
  ecoDopplerTesticular: boolean;
}

export default function RadiologyForm() {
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
  const [isSavingData, setIsSavingData] = useState(false);

  const { loadPatientByCedula, loadPatient, loadPatientByCedulaWithFormStats } =
    usePatients();
  const { user } = useAuth?.() ?? { user: null };
  const [cedula] = useState<string>(() => {
    return searchParams?.get("cedula") || (params as any)?.cedula || "";
  });
  const [formData, setFormData] = useState<RadiologyFormData>({
    patientName: "",
    age: "",
    patientPhone: "",
    date: "",
    doctor: "Martha Lorena Núñez Balladares",
    doctorPhone: "0960028708",
    clinic: "Departamento Médico EP-EMA",
    clinicPhone: "032406940",
    numero: "",

    craneoSimple3D: false,
    craneoSimpleContrastado3D: false,
    fosaPosterior: false,
    oidosPenascos3D: false,
    orbitas: false,
    macizoFacial: false,
    senosParanasales3D4D: false,
    cuelloSimpleContrastado3D4D: false,
    cuelloSimple3D: false,
    toraxSimpleContrastado: false,
    toraxSimple: false,
    abdomenSimpleContrastado: false,
    abdomenSimple: false,
    abdomenPelvisSimpleContrastado: false,
    pelvisSimple: false,
    pelvisSimpleContrastado: false,
    angiotacCerebral3D: false,
    angiotacAbdominal: false,
    angiotacCuello: false,
    angiotacMiembros: false,
    columnaCervical: false,
    columnaDorsal: false,
    columnaLumbar3D: false,
    estudioHerniaDisco: false,
    urotacSimple3D: false,
    urotacSimpleContrastado: false,
    enteroTac: false,

    esofagograma: false,
    serieGastroDuodenal: false,
    transitoIntestinal: false,
    colonPorEnema: false,
    colangiografiaTranKehr: false,
    histerosalpingografia: false,
    fistulografia: false,
    sialografia: false,
    mamografia: false,

    controlEmbarazoPrimerTrimestre: false,
    ecoObstetricoMorfologico: false,
    ecoObstetricoFlujometriaDoppler: false,
    ecoObstetricoEstructural: false,
    ecoObstetricoPerfilBiofisico: false,
    ecoTransvaginal: false,
    ecoAbdominal: false,
    ecoPelvico: false,
    ecoRinonesViasUrinarias: false,
    ecoRenalProstatico: false,
    ecoTiroides: false,
    ecoOrbitas: false,
    ecoMamario: false,
    ecoTesticular: false,
    ecoTransfontanelar: false,
    ecoPiloro: false,

    ecoHombro: false,
    ecoCodo: false,
    ecoPuñoMano: false,
    ecoCaderaNino: false,
    ecoCaderaAdulto: false,
    ecoMuscular: false,
    ecoRodilla: false,
    ecoTendonAquiles: false,
    ecoArcoPlantar: false,

    ecoDopplerVenosoMI: false,
    ladoVenosoMI: "",
    ecoDopplerArterialMI: false,
    ladoArterialMI: "",
    ecoDopplerCarotidas: false,
    ecoDopplerMiembroSuperior: false,
    ladoMiembroSuperior: "",
    ecoDopplerPortal: false,
    ecoDopplerArteriasRenales: false,
    ecoDopplerTesticular: false,
  });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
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
      msp_form_id: "b00dc77e-b674-4b43-b0bd-bb774404e994",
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

      const payload = {
        medical_record_id: "1",
        msp_form_id: "b00dc77e-b674-4b43-b0bd-bb774404e994",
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

  async function exportToExcel() {
    try {
      const response = await fetch("/examenes.xlsx");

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

      worksheet.getCell("A4").value = formData.patientName || "";
      worksheet.getCell("F4").value = formData.age || "";
      worksheet.getCell("M4").value = formData.patientPhone || "";
      worksheet.getCell("U4").value = formData.date || "";
      worksheet.getCell("A6").value = formData.doctor || "";
      worksheet.getCell("F6").value = formData.doctorPhone || "";
      worksheet.getCell("M6").value = formData.clinic || "";
      worksheet.getCell("U6").value = formData.clinicPhone || "";
      worksheet.getCell("C1").value = formData.numero;

      worksheet.getCell("A10").value = formData.craneoSimple3D ? "X" : "";
      worksheet.getCell("A11").value = formData.craneoSimpleContrastado3D
        ? "X"
        : "";
      worksheet.getCell("A12").value = formData.fosaPosterior ? "X" : "";
      worksheet.getCell("A13").value = formData.oidosPenascos3D ? "X" : "";
      worksheet.getCell("A14").value = formData.orbitas ? "X" : "";
      worksheet.getCell("A15").value = formData.macizoFacial ? "X" : "";
      worksheet.getCell("A16").value = formData.senosParanasales3D4D ? "X" : "";
      worksheet.getCell("A17").value = formData.cuelloSimpleContrastado3D4D
        ? "X"
        : "";
      worksheet.getCell("A18").value = formData.cuelloSimple3D ? "X" : "";
      worksheet.getCell("A19").value = formData.toraxSimpleContrastado
        ? "X"
        : "";
      worksheet.getCell("A20").value = formData.toraxSimple ? "X" : "";
      worksheet.getCell("A21").value = formData.abdomenSimpleContrastado
        ? "X"
        : "";
      worksheet.getCell("A22").value = formData.abdomenSimple ? "X" : "";
      worksheet.getCell("A23").value = formData.abdomenPelvisSimpleContrastado
        ? "X"
        : "";
      worksheet.getCell("A24").value = formData.pelvisSimple ? "X" : "";
      worksheet.getCell("A25").value = formData.pelvisSimpleContrastado
        ? "X"
        : "";
      worksheet.getCell("A26").value = formData.angiotacCerebral3D ? "X" : "";
      worksheet.getCell("A27").value = formData.angiotacAbdominal ? "X" : "";
      worksheet.getCell("A28").value = formData.angiotacCuello ? "X" : "";
      worksheet.getCell("G9").value = formData.angiotacMiembros ? "X" : "";
      worksheet.getCell("G10").value = formData.columnaCervical ? "X" : "";
      worksheet.getCell("G11").value = formData.columnaDorsal ? "X" : "";
      worksheet.getCell("G12").value = formData.columnaLumbar3D ? "X" : "";
      worksheet.getCell("G13").value = formData.estudioHerniaDisco ? "X" : "";
      worksheet.getCell("G14").value = formData.urotacSimple3D ? "X" : "";
      worksheet.getCell("G15").value = formData.urotacSimpleContrastado
        ? "X"
        : "";
      worksheet.getCell("G16").value = formData.enteroTac ? "X" : "";

      worksheet.getCell("G19").value = formData.esofagograma ? "X" : "";
      worksheet.getCell("G20").value = formData.serieGastroDuodenal ? "X" : "";
      worksheet.getCell("G21").value = formData.transitoIntestinal ? "X" : "";
      worksheet.getCell("G22").value = formData.colonPorEnema ? "X" : "";
      worksheet.getCell("G23").value = formData.colangiografiaTranKehr
        ? "X"
        : "";
      worksheet.getCell("G24").value = formData.histerosalpingografia
        ? "X"
        : "";
      worksheet.getCell("G25").value = formData.fistulografia ? "X" : "";
      worksheet.getCell("G26").value = formData.sialografia ? "X" : "";
      worksheet.getCell("G27").value = formData.mamografia ? "X" : "";

      worksheet.getCell("N10").value = formData.controlEmbarazoPrimerTrimestre
        ? "X"
        : "";
      worksheet.getCell("N11").value = formData.ecoObstetricoMorfologico
        ? "X"
        : "";
      worksheet.getCell("N12").value = formData.ecoObstetricoFlujometriaDoppler
        ? "X"
        : "";
      worksheet.getCell("N13").value = formData.ecoObstetricoEstructural
        ? "X"
        : "";
      worksheet.getCell("N14").value = formData.ecoObstetricoPerfilBiofisico
        ? "X"
        : "";
      worksheet.getCell("N15").value = formData.ecoTransvaginal ? "X" : "";
      worksheet.getCell("N16").value = formData.ecoAbdominal ? "X" : "";
      worksheet.getCell("N17").value = formData.ecoPelvico ? "X" : "";
      worksheet.getCell("N18").value = formData.ecoRinonesViasUrinarias
        ? "X"
        : "";
      worksheet.getCell("N19").value = formData.ecoRenalProstatico ? "X" : "";
      worksheet.getCell("N20").value = formData.ecoTiroides ? "X" : "";
      worksheet.getCell("N21").value = formData.ecoOrbitas ? "X" : "";
      worksheet.getCell("N22").value = formData.ecoMamario ? "X" : "";
      worksheet.getCell("N23").value = formData.ecoTesticular ? "X" : "";
      worksheet.getCell("N24").value = formData.ecoTransfontanelar ? "X" : "";
      worksheet.getCell("N25").value = formData.ecoPiloro ? "X" : "";

      worksheet.getCell("V10").value = formData.ecoHombro ? "X" : "";
      worksheet.getCell("V11").value = formData.ecoCodo ? "X" : "";
      worksheet.getCell("V12").value = formData.ecoPuñoMano ? "X" : "";
      worksheet.getCell("V13").value = formData.ecoCaderaNino ? "X" : "";
      worksheet.getCell("V14").value = formData.ecoCaderaAdulto ? "X" : "";
      worksheet.getCell("V15").value = formData.ecoMuscular ? "X" : "";
      worksheet.getCell("V16").value = formData.ecoRodilla ? "X" : "";
      worksheet.getCell("V17").value = formData.ecoTendonAquiles ? "X" : "";
      worksheet.getCell("V18").value = formData.ecoArcoPlantar ? "X" : "";

      worksheet.getCell("V21").value = formData.ecoDopplerVenosoMI ? "X" : "";
      worksheet.getCell("Z21").value = formData.ladoVenosoMI || "";
      worksheet.getCell("V22").value = formData.ecoDopplerArterialMI ? "X" : "";
      worksheet.getCell("Z22").value = formData.ladoArterialMI || "";
      worksheet.getCell("V23").value = formData.ecoDopplerCarotidas ? "X" : "";
      worksheet.getCell("V24").value = formData.ecoDopplerMiembroSuperior
        ? "X"
        : "";
      worksheet.getCell("Z24").value = formData.ladoMiembroSuperior || "";
      worksheet.getCell("V25").value = formData.ecoDopplerPortal ? "X" : "";
      worksheet.getCell("V26").value = formData.ecoDopplerArteriasRenales
        ? "X"
        : "";
      worksheet.getCell("V27").value = formData.ecoDopplerTesticular ? "X" : "";

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Radiologia_${formData.patientName || "paciente"}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error al exportar a Excel:", error);
      alert("Error al exportar a Excel");
    }
  }

  const calculateAge = (birthDate: string): string => {
    if (!birthDate) return "";

    const today = new Date();
    const birth = new Date(birthDate);

    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();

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
                numero: prev.numero || "1",
                cedula: prev.cedula || (patientData.cedula ?? ""),
                age: calculateAge(patientData.fechaNacimiento ?? ""),
                direccion: prev.direccion || (patientData.direccion ?? ""),
                patientPhone: prev.telefono || (patientData.telefono ?? ""),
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
              "RX-001",
              doctorId ?? "",
            );
            const doctor = await loadPatient(doctorId || "");
            patientId =
              paciente?.id ?? paciente?.data?.id ?? paciente?.patient?.id;

            if (paciente) {
              setFormData((prev: any) => ({
                ...prev,
                patientName: paciente?.nombres + " " + paciente?.apellidos,
                numero:
                  prev.numero ||
                  (paciente.siguienteNumeroFormulario?.toString() ?? ""),
                cedula: prev.cedula || (paciente?.cedula ?? ""),
                age: calculateAge(paciente?.fechaNacimiento ?? ""),
                direccion: prev.direccion || (paciente?.direccion ?? ""),
                patientPhone: prev.telefono || (paciente?.telefono ?? ""),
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

  const renderSection = (
    title: string,
    fields: {
      label: string;
      name: string;
      hasSelect?: boolean;
      options?: string[];
    }[],
  ) => (
    <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
      <CardHeader className="bg-gradient-to-r from-blue-100 to-cyan-100 border-b border-gray-200">
        <CardTitle className="text-blue-800 uppercase">{title}</CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {fields.map((field) => (
            <div key={field.name} className="flex items-center space-x-2 my-1">
              <input
                type="checkbox"
                id={field.name}
                name={field.name}
                checked={
                  formData[field.name as keyof RadiologyFormData] as boolean
                }
                onChange={handleChange}
                className="w-5 h-5 text-blue-600 focus:ring-blue-500"
              />
              <Label
                htmlFor={field.name}
                className="text-gray-700 font-medium cursor-pointer flex-1"
              >
                {field.label}
              </Label>
              {field.hasSelect && (
                <select
                  name={`${field.name.replace("ecoDoppler", "lado")}`}
                  value={
                    formData[
                      `${field.name.replace(
                        "ecoDoppler",
                        "lado",
                      )}` as keyof RadiologyFormData
                    ] as string
                  }
                  onChange={handleChange}
                  className="w-10 border-gray-300 focus:border-blue-500 rounded-md p-1"
                  disabled={!formData[field.name as keyof RadiologyFormData]}
                >
                  <option value="">Seleccionar</option>
                  <option value="Derecho">Derecho</option>
                  <option value="Izquierdo">Izquierdo</option>
                  <option value="Bilateral">Bilateral</option>
                </select>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );

  const router = Rout();

  const handleCancel = () => {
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white/95 backdrop-blur-sm shadow-md border-b border-gray-200 rounded-lg mb-6 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-700 to-blue-500 rounded-full flex items-center justify-center shadow-md">
                <FileText className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-700 to-blue-500 bg-clip-text text-transparent">
                  Formulario de Radiología y Estudios de Imagen
                </h1>
                <p className="text-sm text-gray-600 font-medium">
                  Complete todos los estudios de imagen requeridos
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
            <CardHeader className="bg-gradient-to-r from-blue-100 to-cyan-100 border-b border-gray-200">
              <CardTitle className="text-blue-800">DATOS GENERALES</CardTitle>
            </CardHeader>
            <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">
                  Nombre del Paciente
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
                <Label className="text-gray-700 font-medium">Edad</Label>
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
                  Teléfono Paciente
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
                <Label className="text-gray-700 font-medium">Fecha</Label>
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
                <Label className="text-gray-700 font-medium">Doctor</Label>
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
                  Teléfono Doctor
                </Label>
                <Input
                  type="text"
                  name="doctorPhone"
                  value={formData.doctorPhone}
                  onChange={handleChange}
                  className="border-gray-300 focus:border-blue-500"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">Clínica</Label>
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
                  Teléfono Clínica
                </Label>
                <Input
                  type="text"
                  name="clinicPhone"
                  value={formData.clinicPhone}
                  onChange={handleChange}
                  className="border-gray-300 focus:border-blue-500"
                />
              </div>
            </CardContent>
          </Card>

          {renderSection("TOMOGRAFÍA COMPUTARIZADA", [
            { label: "Cráneo simple 3D", name: "craneoSimple3D" },
            {
              label: "Cráneo simple y contrastado 3D",
              name: "craneoSimpleContrastado3D",
            },
            { label: "Fosa Posterior", name: "fosaPosterior" },
            { label: "Oídos / Peñascos 3D", name: "oidosPenascos3D" },
            { label: "Orbitas", name: "orbitas" },
            { label: "Macizo facial", name: "macizoFacial" },
            {
              label: "Senos paranasales 3D - 4D",
              name: "senosParanasales3D4D",
            },
            {
              label: "Cuello simple y contrastado 3D - 4D",
              name: "cuelloSimpleContrastado3D4D",
            },
            { label: "Cuello simple 3D", name: "cuelloSimple3D" },
            {
              label: "Tórax simple y contrastado",
              name: "toraxSimpleContrastado",
            },
            { label: "Tórax simple", name: "toraxSimple" },
            {
              label: "Abdomen simple y contrastado",
              name: "abdomenSimpleContrastado",
            },
            { label: "Abdomen simple", name: "abdomenSimple" },
            {
              label: "Abdomen y pelvis simple y contrastado",
              name: "abdomenPelvisSimpleContrastado",
            },
            { label: "Pelvis simple", name: "pelvisSimple" },
            {
              label: "Pelvis simple y contrastado",
              name: "pelvisSimpleContrastado",
            },
            { label: "Angiotac cerebral 3D", name: "angiotacCerebral3D" },
            { label: "Angiotac abdominal", name: "angiotacAbdominal" },
            { label: "Angiotac cuello", name: "angiotacCuello" },
            {
              label: "Angiotac miembros superiores e inferiores",
              name: "angiotacMiembros",
            },
            { label: "Columna Cervical", name: "columnaCervical" },
            { label: "Columna Dorsal", name: "columnaDorsal" },
            { label: "Columna Lumbar 3D", name: "columnaLumbar3D" },
            { label: "Estudio de hernia de disco", name: "estudioHerniaDisco" },
            { label: "Urotac simple 3D", name: "urotacSimple3D" },
            {
              label: "Urotac simple y contrastado",
              name: "urotacSimpleContrastado",
            },
            { label: "Entero Tac", name: "enteroTac" },
          ])}

          {renderSection("ESTUDIOS CONTRASTADOS Y RADIOLÓGICOS", [
            { label: "Esofagograma", name: "esofagograma" },
            { label: "Serie gastro duodenal", name: "serieGastroDuodenal" },
            { label: "Tránsito intestinal", name: "transitoIntestinal" },
            { label: "Colon por enema", name: "colonPorEnema" },
            {
              label: "Colangiografía Tran Kehr",
              name: "colangiografiaTranKehr",
            },
            { label: "Histerosalpingografía", name: "histerosalpingografia" },
            { label: "Fistulografía", name: "fistulografia" },
            { label: "Sialografía", name: "sialografia" },
            { label: "Mamografía", name: "mamografia" },
          ])}

          {renderSection("ECOGRAFÍA GENERAL", [
            {
              label: "Control de embarazo primer trimestre",
              name: "controlEmbarazoPrimerTrimestre",
            },
            {
              label: "Eco obstétrico morfológico",
              name: "ecoObstetricoMorfologico",
            },
            {
              label: "Eco obstétrico flujometría doppler",
              name: "ecoObstetricoFlujometriaDoppler",
            },
            {
              label: "Eco obstétrico estructural",
              name: "ecoObstetricoEstructural",
            },
            {
              label: "Eco obstétrico perfil biofísico",
              name: "ecoObstetricoPerfilBiofisico",
            },
            { label: "Eco transvaginal", name: "ecoTransvaginal" },
            { label: "Eco abdominal", name: "ecoAbdominal" },
            { label: "Eco pélvico", name: "ecoPelvico" },
            {
              label: "Eco riñones y vías urinarias",
              name: "ecoRinonesViasUrinarias",
            },
            { label: "Eco renal y prostático", name: "ecoRenalProstatico" },
            { label: "Eco tiroides", name: "ecoTiroides" },
            { label: "Eco órbitas", name: "ecoOrbitas" },
            { label: "Eco mamario", name: "ecoMamario" },
            { label: "Eco testicular", name: "ecoTesticular" },
            { label: "Eco transfontanelar", name: "ecoTransfontanelar" },
            { label: "Eco píloro", name: "ecoPiloro" },
          ])}

          {renderSection("ECOGRAFÍA MÚSCULO ESQUELÉTICO", [
            { label: "Hombro", name: "ecoHombro" },
            { label: "Codo", name: "ecoCodo" },
            { label: "Puño y mano", name: "ecoPuñoMano" },
            { label: "Cadera niño", name: "ecoCaderaNino" },
            { label: "Cadera adulto", name: "ecoCaderaAdulto" },
            { label: "Muscular", name: "ecoMuscular" },
            { label: "Rodilla", name: "ecoRodilla" },
            { label: "Tendón de Aquiles", name: "ecoTendonAquiles" },
            { label: "Arco Plantar", name: "ecoArcoPlantar" },
          ])}

          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-blue-100 to-cyan-100 border-b border-gray-200">
              <CardTitle className="text-blue-800 uppercase">
                DOPPLER COLOR
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  {
                    label: "Eco doppler venoso MI",
                    name: "ecoDopplerVenosoMI",
                    selectName: "ladoVenosoMI",
                  },
                  {
                    label: "Eco doppler arterial MI",
                    name: "ecoDopplerArterialMI",
                    selectName: "ladoArterialMI",
                  },
                  {
                    label: "Eco doppler carótidas",
                    name: "ecoDopplerCarotidas",
                  },
                  {
                    label: "Eco doppler miembro superior",
                    name: "ecoDopplerMiembroSuperior",
                    selectName: "ladoMiembroSuperior",
                  },
                  { label: "Eco doppler portal", name: "ecoDopplerPortal" },
                  {
                    label: "Eco doppler arterias renales",
                    name: "ecoDopplerArteriasRenales",
                  },
                  {
                    label: "Eco doppler testicular",
                    name: "ecoDopplerTesticular",
                  },
                ].map((field) => (
                  <div key={field.name} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={field.name}
                      name={field.name}
                      checked={
                        formData[
                          field.name as keyof RadiologyFormData
                        ] as boolean
                      }
                      onChange={handleChange}
                      className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                    />
                    <Label
                      htmlFor={field.name}
                      className="text-gray-700 font-medium cursor-pointer flex-1"
                    >
                      {field.label}
                    </Label>
                    {field.selectName && (
                      <select
                        name={field.selectName}
                        value={
                          formData[
                            field.selectName as keyof RadiologyFormData
                          ] as string
                        }
                        onChange={handleChange}
                        className="w-24 border-gray-300 focus:border-blue-500 rounded-md p-1"
                        disabled={
                          !formData[field.name as keyof RadiologyFormData]
                        }
                      >
                        <option value="">Seleccionar</option>
                        <option value="Derecho">Derecho</option>
                        <option value="Izquierdo">Izquierdo</option>
                        <option value="Bilateral">Bilateral</option>
                      </select>
                    )}
                  </div>
                ))}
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
