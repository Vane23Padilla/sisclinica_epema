"use client";

import React, { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Save, Download, Ban, Loader2 } from "lucide-react";
import ExcelJS from "exceljs";
import { useCompleteForms } from "@/src/presentation/hooks/useCompleteForms";
import { toast } from "sonner";
import { useSearchParams, useParams } from "next/navigation";
import { usePatients } from "@/src/presentation/hooks/usePatients";
import { useAuth } from "@/src/presentation/hooks/useAuth";
import { Toaster } from "@/components/ui/sonner";
import { useRouter as Rout } from "next/navigation";

const CELL = {
  historiaClinicaNro: "D6",
  lugarFechaLeft: "B7",
  datosPaciente: "D9",
  nombrePaciente: "D9",
  edad: "F9",
  cie10: "D10",
  alergias: "D11",
  medicamentos: "B13",

  recetaNro: "F6",
  indicaciones: "H8",
  lugarFechaRight: "L6",
  signosAlarma: "H30",
} as const;

interface Medicamento {
  id: string;
  nombre: string;
  dosis: string;
  frecuencia: string;
  duracion: string;
}

interface RecetaOdontologicaFormData {
  historiaClinicaNro: string;
  recetaNro: string;
  fecha: string;

  nombrePaciente: string;
  edad: string;
  cie10: string;
  alergias: string;

  medicamentos: Medicamento[];

  indicaciones: string;
  signosAlarma: string;

  firmaMedico: string;
}

function newMedicamento(): Medicamento {
  return {
    id: crypto.randomUUID(),
    nombre: "",
    dosis: "",
    frecuencia: "",
    duracion: "",
  };
}

function isoToDate(iso?: string) {
  if (!iso) return null;
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(iso)) {
    const [dd, mm, yyyy] = iso.split("/");
    return new Date(Number(yyyy), Number(mm) - 1, Number(dd));
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    const [yyyy, mm, dd] = iso.split("-");
    return new Date(Number(yyyy), Number(mm) - 1, Number(dd));
  }
  return null;
}

function setDate(
  ws: ExcelJS.Worksheet,
  addr: string | undefined,
  iso?: string,
) {
  if (!addr) return;
  const dt = isoToDate(iso);
  const cell = ws?.getCell(addr);
  if (dt) {
    cell.value = dt;
    (cell as any).numFmt = "dd/mm/yyyy";
  } else {
    cell.value = iso ?? "";
  }
}

function parseCellAddress(addr: string) {
  const m = addr.match(/^([A-Z]+)(\d+)$/i);
  if (!m) throw new Error(`Dirección de celda inválida: ${addr}`);
  return { col: m[1].toUpperCase(), row: parseInt(m[2], 10) };
}

function splitTextIntoLines(text: string, maxCharsPerLine = 70) {
  const paragraphs = (text || "").split(/\r?\n/);
  const lines: string[] = [];

  for (const p of paragraphs) {
    const words = p.trim().split(/\s+/).filter(Boolean);
    let current = "";
    for (const w of words) {
      if ((current + " " + w).trim().length <= maxCharsPerLine) {
        current = (current ? current + " " : "") + w;
      } else {
        if (current) lines.push(current);
        current = w.length > maxCharsPerLine ? w : w;
      }
    }
    if (current) lines.push(current);
    if (p === "" && lines[lines.length - 1] !== "") {
      lines.push("");
    }
  }
  return lines;
}

function writeLinesDown(
  ws: ExcelJS.Worksheet,
  startAddr: string,
  text: string,
  opts?: { maxCharsPerLine?: number; stopBeforeAddr?: string },
) {
  const { col, row } = parseCellAddress(startAddr);
  const maxCharsPerLine = opts?.maxCharsPerLine ?? 70;

  const lines = splitTextIntoLines(text, maxCharsPerLine);

  const hardStopRow = opts?.stopBeforeAddr
    ? parseCellAddress(opts.stopBeforeAddr).row
    : Number.POSITIVE_INFINITY;

  const endRow = Math.min(row + Math.max(lines.length, 1), hardStopRow);
  for (let r = row; r < endRow; r++) {
    ws.getCell(`${col}${r}`).value = "";
    ws.getCell(`${col}${r}`).alignment = { wrapText: false, vertical: "top" };
  }

  let r = row;
  for (const line of lines) {
    if (r >= hardStopRow) break;
    ws.getCell(`${col}${r}`).value = line || "";
    ws.getCell(`${col}${r}`).alignment = { wrapText: false, vertical: "top" };
    r++;
  }
}

async function exportToExcel(formData: RecetaOdontologicaFormData) {
  try {
    const resp = await fetch("/Recetario_General.xlsx");
    if (!resp.ok) throw new Error("No se pudo cargar la plantilla de receta");
    const ab = await resp.arrayBuffer();

    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(ab);
    const ws = wb.getWorksheet("Recetario Medicina General");
    if (!ws)
      throw new Error("No se pudo cargar la hoja de receta general", {
        cause: "ws",
      } as any);

    const set = (addr: string | undefined, val: any) => {
      if (!addr) return;
      ws.getCell(addr).value = val ?? "";
    };

    set(CELL.historiaClinicaNro, formData.historiaClinicaNro);
    set(CELL.recetaNro, formData.recetaNro);

    const fechaHoy = new Date().toLocaleDateString("es-ES");
    set(CELL.lugarFechaLeft, `Ambato, ${fechaHoy}`);
    set(CELL.lugarFechaRight, `Ambato, ${fechaHoy}`);

    set(CELL.nombrePaciente, formData.nombrePaciente);
    set(CELL.edad, formData.edad);
    set(CELL.cie10, formData.cie10);
    set(CELL.alergias, formData.alergias);

    if (formData.medicamentos.length > 0) {
      const medicamentosText = formData.medicamentos
        .map(
          (med) =>
            `${med.nombre} ${med.dosis} - ${med.frecuencia} - ${med.duracion}`,
        )
        .join("\n");

      set(CELL.medicamentos, medicamentosText);
    }

    writeLinesDown(ws, CELL.indicaciones, formData.indicaciones, {
      maxCharsPerLine: 50,
      stopBeforeAddr: "H28",
    });

    writeLinesDown(ws, CELL.signosAlarma, formData.signosAlarma, {
      maxCharsPerLine: 50,
      stopBeforeAddr: "H34",
    });

    // Filtrar medicamentos que tengan contenido y unirlos con saltos de línea
    const medicamentosText = formData.medicamentos
      .map((med) => med.nombre)
      .filter((nombre) => nombre && nombre.trim() !== "")
      .join("\n");

    // Solo escribir si hay medicamentos
    if (medicamentosText) {
      writeLinesDown(ws, CELL.medicamentos, medicamentosText, {
        maxCharsPerLine: 45,
        stopBeforeAddr: "H34",
      });
    }

    const buffer = await wb.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Receta_General_${formData.nombrePaciente || "paciente"}.xlsx`;
    a.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error("Error al exportar:", error);
    alert("Error al exportar la receta. Por favor, intente nuevamente.");
  }
}

export default function RecetaOdontologicaForm() {
  const searchParams = useSearchParams();
  const params = useParams<{ codigo?: string; cedula?: string }>();
  const { loadPatientByCedulaWithFormStats } = usePatients();
  const { user } = useAuth?.() ?? { user: null };

  const [cedula] = useState<string>(() => {
    return searchParams?.get("cedula") || (params as any)?.cedula || "";
  });

  const [ids, setIds] = useState<{ patientId?: string; doctorId?: string }>({});
  const [resolviendoIds, setResolviendoIds] = useState(true);
  const fetchedRef = useRef(false);
  const [isSavingData, setIsSavingData] = useState(false);

  const [formData, setFormData] = useState<RecetaOdontologicaFormData>(() => {
    const defaultData = {
      historiaClinicaNro: "",
      recetaNro: "",
      fecha: new Date().toISOString().split("T")[0],
      nombrePaciente: "",
      edad: "",
      cie10: "",
      alergias: "",
      medicamentos: [newMedicamento()],
      indicaciones: "",
      signosAlarma: "",
      firmaMedico: "Martha Lorena Núñez Balladares",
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
    if (typeof window !== "undefined") {
      const action = sessionStorage.getItem("action");
      if (action === "edit") {
        return sessionStorage.getItem("idForm") || "";
      }
    }
    return "";
  });

  const [cedulaSS, setCedulaSS] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return sessionStorage.getItem("cedula") || "";
    }
    return "";
  });

  const clearFormSessionStorage = () => {
    sessionStorage.removeItem("formData");
    sessionStorage.removeItem("idForm");
    sessionStorage.removeItem("cedula");
  };

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;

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

            setFormData((prev) => ({
              ...prev,
              nombrePaciente: `${patientData.nombres ?? ""} ${
                patientData.apellidos ?? ""
              }`.trim(),
              edad: patientData.edad?.toString?.() ?? prev.edad,
              historiaClinicaNro: "",
              recetaNro: prev.recetaNro || "1",
            }));

            setResolviendoIds(false);
            return;
          } catch (error) {
            console.error("Error al parsear datos de sessionStorage:", error);
          }
        }

        // SOLO SI NO HAY DATOS EN SESSIONSTORAGE, LLAMAR A LA API
        let patientId: string | undefined;
        if (cedula || cedulaSS) {
          const paciente = await loadPatientByCedulaWithFormStats(
            cedula || cedulaSS,
            "MSP-RECETA",
            doctorId ?? "",
          );

          patientId =
            paciente?.id ?? paciente?.data?.id ?? paciente?.patient?.id;

          setIds({ patientId, doctorId });

          if (paciente) {
            setFormData((prev) => ({
              ...prev,
              nombrePaciente: `${paciente.nombres ?? ""} ${
                paciente.apellidos ?? ""
              }`.trim(),
              edad: paciente.edad?.toString?.() ?? prev.edad,
              historiaClinicaNro:
                paciente.historialClinico?.historialMedicinaGeneral?.toString() ??
                "",
              recetaNro:
                prev.recetaNro ||
                (paciente.siguienteNumeroFormulario?.toString() ?? ""),
            }));
          }
        }
      } catch (e) {
        console.error("No se pudieron resolver IDs", e);
        setIds({});
      } finally {
        setResolviendoIds(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setField = <K extends keyof RecetaOdontologicaFormData>(
    key: K,
    value: RecetaOdontologicaFormData[K],
  ) => setFormData((p) => ({ ...p, [key]: value }));

  const handleChange =
    (key: keyof RecetaOdontologicaFormData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setField(key, e.target.value);

  const addMedicamento = () =>
    setFormData((p) => ({
      ...p,
      medicamentos: [...p.medicamentos, newMedicamento()],
    }));

  const removeMedicamento = (id: string) =>
    setFormData((p) => ({
      ...p,
      medicamentos: p.medicamentos.filter((m) => m.id !== id),
    }));

  const handleMedicamentoChange =
    (id: string, field: keyof Medicamento) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setFormData((p) => ({
        ...p,
        medicamentos: p.medicamentos.map((m) =>
          m.id === id ? { ...m, [field]: e.target.value } : m,
        ),
      }));

  const { isLoading, registerCompleteForm, updateCompleteForm } =
    useCompleteForms();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    setIsSavingData(true);
    e.preventDefault();

    if (resolviendoIds) {
      toast.error("Resolviendo identificadores de paciente y médico...");
      setIsSavingData(false);
      return;
    }
    console.log("💻 - INFO - IDS :  ", ids);

    if (!ids.patientId || !ids.doctorId) {
      toast.error("No se pudo resolver el paciente o el médico.");
      setIsSavingData(false);
      return;
    }

    const payload = {
      medical_record_id: "1",
      msp_form_id: "e860a1e1-7edf-11f0-ba51-ca28c7cd5b59",
      patient_id: ids.patientId,
      doctor_id: ids.doctorId,
      data: JSON.stringify(formData),
      file_url: "",
    };

    let response;
    console.log("📍 - INFO - ", idForm, payload);
    if (idForm) {
      response = await updateCompleteForm(idForm, payload);
    } else {
      response = await registerCompleteForm(payload);
    }

    setIsSavingData(false);

    if (response) {
      toast.success("Receta guardada correctamente");
      clearFormSessionStorage();
      handleCancel();
    } else {
      toast.error("Error al registrar la receta");
    }
  };

  const [isExporting, setIsExporting] = useState(false);

  const handleSaveAndExport = async () => {
    setIsSavingData(true);
    if (resolviendoIds) {
      toast.error("Resolviendo identificadores de paciente y médico...");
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
        msp_form_id: "e860a1e1-7edf-11f0-ba51-ca28c7cd5b59",
        patient_id: ids.patientId,
        doctor_id: ids.doctorId,
        data: JSON.stringify(formData),
        file_url: "",
      };

      let response;
      console.log("📍 - INFO - ", idForm, payload);

      if (idForm) {
        response = await updateCompleteForm(idForm, payload);
      } else {
        response = await registerCompleteForm(payload);
      }

      setIsSavingData(false);

      if (!response) {
        toast.error("Error al registrar la receta");
        return;
      }
      toast.success("Receta guardada correctamente");

      await exportToExcel(formData);
      toast.success("Excel descargado");
      clearFormSessionStorage();
      handleCancel();
    } catch (err) {
      console.error(err);
      toast.error("Ocurrió un error al guardar o exportar");
    } finally {
      setIsExporting(false);
    }
  };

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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-100 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white/95 backdrop-blur-sm shadow-md border-b border-gray-200 rounded-lg mb-6 p-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="hidden sm:flex w-12 h-12 bg-gradient-to-br from-blue-700 to-blue-500 rounded-full items-center justify-center shadow-md">
                <FileText className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl md:text-2xl font-bold bg-gradient-to-r from-blue-700 to-blue-500 bg-clip-text text-transparent">
                  Receta Medicina General
                </h1>
                <p className="text-xs sm:text-sm text-gray-600 font-medium">
                  EMPRESA PÚBLICA - EMPRESA MUNICIPAL MERCADO MAYORISTA AMBATO
                  (EP-EMA)
                </p>
                <p className="text-[10px] sm:text-xs text-gray-500">
                  ÁREA MÉDICO GENERAL
                </p>
              </div>
            </div>

            <div className="w-full md:w-auto md:text-right space-y-2">
              <div>
                <Label className="text-gray-700 font-medium">
                  HISTORIA CLÍNICA N°
                </Label>
                <Input
                  value={formData.historiaClinicaNro}
                  onChange={handleChange("historiaClinicaNro")}
                  className="mt-1 w-full sm:w-40 md:w-28 border-gray-300 focus:border-blue-500 text-center"
                />
              </div>
              <div>
                <Label className="text-gray-700 font-medium">RECETA N°</Label>
                <Input
                  value={formData.recetaNro}
                  onChange={handleChange("recetaNro")}
                  className="mt-1 w-full sm:w-40 md:w-28 border-gray-300 focus:border-blue-500 text-center"
                />
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-blue-100 to-cyan-100 border-b border-gray-200">
              <CardTitle className="text-blue-800">
                DATOS DEL PACIENTE
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">
                  Nombre y Apellido
                </Label>
                <Input
                  value={formData.nombrePaciente}
                  onChange={handleChange("nombrePaciente")}
                  className="border-gray-300 focus:border-blue-500"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">Edad</Label>
                <Input
                  value={formData.edad}
                  onChange={handleChange("edad")}
                  className="border-gray-300 focus:border-blue-500"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">CIE-10</Label>
                <Input
                  value={formData.cie10}
                  onChange={handleChange("cie10")}
                  className="border-gray-300 focus:border-blue-500"
                  placeholder="Código de diagnóstico"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">Fecha</Label>
                <Input
                  type="date"
                  value={formData.fecha}
                  onChange={handleChange("fecha")}
                  className="border-gray-300 focus:border-blue-500"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="text-gray-700 font-medium">
                  Antecedentes de Alergias
                </Label>
                <Textarea
                  value={formData.alergias}
                  onChange={handleChange("alergias")}
                  className="border-gray-300 focus:border-blue-500"
                  placeholder="Listar alergias conocidas a medicamentos o materiales"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-blue-100 to-cyan-100 border-b border-gray-200">
              <CardTitle className="text-blue-800">
                MEDICAMENTOS RECETADOS (Rp)
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <Textarea
                value={formData.medicamentos
                  .map((med) => med.nombre)
                  .join("\n")}
                onChange={(e) => {
                  const lines = e.target.value.split("\n");
                  const newMedicamentos = lines.map((line) => ({
                    id: crypto.randomUUID(),
                    nombre: line,
                    dosis: "",
                    frecuencia: "",
                    duracion: "",
                  }));
                  setFormData((prev) => ({
                    ...prev,
                    medicamentos:
                      newMedicamentos.length > 0
                        ? newMedicamentos
                        : [newMedicamento()],
                  }));
                }}
                className="border-gray-300 focus:border-blue-500 min-h-40"
                placeholder="Ingrese los medicamentos (uno por línea)"
              />
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
              <CardHeader className="bg-gradient-to-r from-blue-100 to-cyan-100 border-b border-gray-200">
                <CardTitle className="text-blue-800">INDICACIONES</CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <Textarea
                  value={formData.indicaciones}
                  onChange={handleChange("indicaciones")}
                  className="border-gray-300 focus:border-blue-500 min-h-40"
                  placeholder="Instrucciones para el paciente sobre el uso de los medicamentos y cuidados generales"
                />
              </CardContent>
            </Card>

            <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
              <CardHeader className="bg-gradient-to-r from-blue-100 to-cyan-100 border-b border-gray-200">
                <CardTitle className="text-blue-800">
                  SIGNOS DE ALARMA
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <Textarea
                  value={formData.signosAlarma}
                  onChange={handleChange("signosAlarma")}
                  className="border-gray-300 focus:border-blue-500 min-h-40"
                  placeholder="Síntomas o signos que requieren atención médica inmediata"
                />
              </CardContent>
            </Card>
          </div>

          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-blue-100 to-cyan-100 border-b border-gray-200">
              <CardTitle className="text-blue-800">
                FIRMA DEL MÉDICO-GENERAL
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <Input
                value={formData.firmaMedico}
                onChange={handleChange("firmaMedico")}
                className="border-gray-300 focus:border-blue-500"
                placeholder="Nombre completo y firma del profesional"
              />
            </CardContent>
          </Card>

          <div className="flex flex-col md:flex-row justify-center gap-4 mt-8 w-full max-w-xl mx-auto">
            <Button
              type="submit"
              disabled={isLoading || resolviendoIds}
              className="bg-green-700 hover:bg-green-600 text-white px-6 py-3 shadow-md disabled:opacity-60 w-full md:w-auto"
            >
              <Save className="w-5 h-5 mr-2" />
              Guardar Formulario
            </Button>

            <Button
              type="button"
              onClick={handleSaveAndExport}
              disabled={isLoading || resolviendoIds || isExporting}
              className="bg-blue-700 hover:bg-blue-600 text-white px-6 py-3 shadow-md w-full md:w-auto disabled:opacity-60"
            >
              <Download className="w-5 h-5 mr-2" />
              Guardar y Exportar Excel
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
