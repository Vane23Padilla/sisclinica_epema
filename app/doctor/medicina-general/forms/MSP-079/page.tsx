"use client";

import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { useParams, useSearchParams } from "@/node_modules/next/navigation";
import { usePatients } from "@/src/presentation/hooks/usePatients";
import { useAuth } from "@/src/presentation/hooks/useAuth";
import { toast } from "sonner";
import { useCompleteForms } from "@/src/presentation/hooks/useCompleteForms";
import { Toaster } from "@/components/ui/sonner";
import { useRouter as Rout } from "next/navigation";
import { MSP079DiagnosticRow } from "@/components/MSP079DiagnosticRow";

const CELL = {
  formularioN: "D3",

  institucionSistema: "A4",
  establecimientoSaludEmpresa: "D4",
  unicodigo: "G4",
  apellidos: "I4",
  nombres: "L4",
  sexo: "R4",
  cedula: "S4",
  fechaExamen: "W4",

  edad: "A8",
  fechaUltimoLaboral: "C8",
  fechaReingreso: "F8",
  total: "H8",
  causaSalida: "K8",

  datosClinicos: "A12",

  examenesStart: { row: 20, colExamen: 1, colFecha: 6, colResultado: 9 },
  resultadosObservaciones: "C25",

  efrObservaciones: "B38",

  diagnoticosStart: {
    row: 30,
    colDiagnostico: 1,
    colCIE: 9,
    colOIT: 13,
    colPresuntivo: 17,
    colDInicial: 19,
    colDInicialCL: 22,
    colDControl: 24,
  },
  apto: "E35",
  aptoOnservacion: "K35",
  aptoLimitado: "S35",
  noApto: "Y35",
  tipoObservacion: "E36",
  tipoLimitacion: "E37",

  observacionEstadoActual: "A40",

  detalleEstadoSalud: "B58",

  fechaAtencion: "B48",
  horaAtencion: "E48",
  profesionalNombres: "G48",
  profesionalCodigo: "O48",

  thNombreApellido: "B67",
} as const;

const MARKS = {
  sexo_F: "H7",
  sexo_M: "I7",
};

type CP_SP = "CP" | "SP" | "";

interface ExamenFila {
  id: string;
  examen: string;
  fecha: string;
  resultado: string;
}

interface DiagnosticFila {
  id: string;
  descripcion: string;
  cie: string;
  oit: string;
  presuntivo: string;
  defInicial: string;
  defInicialCL: string;
  defControl: string;
}

interface MedicalRetiroFormData {
  formularioN: string;

  institucionSistema: string;
  establecimientoSaludEmpresa: string;
  unicodigo: string;
  apellidos: string;
  nombres: string;
  sexo: "F" | "M" | "";
  cedula: string;
  fechaExamen: string;

  edad: string;
  fechaUltimoLaboral: string;
  fechaReingreso: string;
  total: string;
  causaSalida: string;

  datosClinicos: string;

  resultadosObservaciones: string;

  aptitud: string;
  tipoObservacion: string;
  tipoLimitacion: string;

  examenes: ExamenFila[];
  diagnosticos: DiagnosticFila[];
  examenesObservaciones: string;

  observacionEstadoActual: string;

  detalleEstadoSalud: string;

  fechaAtencion: string;
  horaAtencion: string;
  profesionalNombres: string;
  profesionalCodigo: string;

  thNombreApellido: string;
}

const REGIONES_EFR = [
  "Piel - Cicatrices",
  "Piel - Tatuajes",
  "Piel y Faneras",
  "Ojos - Párpados",
  "Ojos - Conjuntivas",
  "Ojos - Pupilas",
  "Ojos - Córnea",
  "Ojos - Movilidad",
  "Oído - C. auditivo externo",
  "Oído - Pabellón",
  "Oído - Tímpanos",
  "Oro faringe - Labios",
  "Oro faringe - Lengua",
  "Oro faringe - Faringe",
  "Oro faringe - Amígdalas",
  "Oro faringe - Dentadura",
  "Nariz - Tabique",
  "Nariz - Cornetes",
  "Nariz - Mucosas",
  "Senos paranasales",
  "Cuello - Tiroides/masas",
  "Cuello - Movilidad",
  "Torso - Mamas",
  "Corazón",
  "Torso - Pulmones",
  "Parrilla Costal",
  "Abdomen - Vísceras",
  "Pared abdominal",
  "Flexibilidad",
  "Columna - Desviación",
  "Dolor",
  "Pelvis - Pelvis",
  "Genitales",
  "Vascular",
  "Miembros superiores",
  "Miembros inferiores",
  "Neurológico - Fuerza",
  "Neurológico - Sensibilidad",
  "Marcha",
  "Reflejos",
];
function makeEmptyEFR(): Record<string, CP_SP> {
  const o: Record<string, CP_SP> = {};
  REGIONES_EFR.forEach((r) => (o[r] = ""));
  return o;
}
function newExamenRow(): ExamenFila {
  return { id: crypto.randomUUID(), examen: "", fecha: "", resultado: "" };
}

function newDiagnosticRow(): DiagnosticFila {
  return {
    id: crypto.randomUUID(),
    descripcion: "",
    cie: "",
    oit: "",
    presuntivo: "",
    defInicial: "",
    defInicialCL: "",
    defControl: "",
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
  const cell = ws.getCell(addr);
  if (dt) {
    cell.value = dt;
    cell.numFmt = "dd/mm/yyyy";
  } else {
    cell.value = iso ?? "";
  }
}

// Helper function to parse cell address like "A12" into {col: "A", row: 12}
function parseCellAddress(addr: string): { col: string; row: number } {
  const match = addr.match(/^([A-Z]+)(\d+)$/);
  if (!match) throw new Error(`Invalid cell address: ${addr}`);
  return { col: match[1], row: parseInt(match[2], 10) };
}

// Helper function to split text into lines with max characters per line
function splitTextIntoLines(text: string, maxCharsPerLine: number): string[] {
  if (!text || text.trim() === "") return [];

  const paragraphs = text.split(/\n+/);
  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    if (paragraph.trim() === "") continue;

    if (paragraph.length <= maxCharsPerLine) {
      lines.push(paragraph.trim());
      continue;
    }

    const words = paragraph.split(/\s+/);
    let currentLine = "";

    for (const word of words) {
      if (word.length > maxCharsPerLine) {
        if (currentLine) {
          lines.push(currentLine.trim());
          currentLine = "";
        }
        for (let i = 0; i < word.length; i += maxCharsPerLine) {
          lines.push(word.substring(i, i + maxCharsPerLine));
        }
        continue;
      }

      const testLine = currentLine ? `${currentLine} ${word}` : word;

      if (testLine.length <= maxCharsPerLine) {
        currentLine = testLine;
      } else {
        if (currentLine) {
          lines.push(currentLine.trim());
        }
        currentLine = word;
      }
    }

    if (currentLine.trim()) {
      lines.push(currentLine.trim());
    }
  }

  return lines.length > 0 ? lines : [""];
}

// Function to write text respecting Enter key line breaks
function writeTextInMultipleCells(
  ws: ExcelJS.Worksheet,
  startCol: string,
  startRow: number,
  text: string,
  charsPerCell: number,
  maxRows: number,
) {
  if (!text || !text.trim()) {
    ws.getCell(`${startCol}${startRow}`).value = "";
    return;
  }

  console.log(
    `📝 writeTextInMultipleCells: Starting at ${startCol}${startRow}`,
  );
  console.log(`📝 Text: "${text.substring(0, 50)}..."`);
  console.log(`📝 Chars per cell: ${charsPerCell}, Max rows: ${maxRows}`);

  const userLines = text.split(/\n/);
  const finalLines: string[] = [];

  for (const userLine of userLines) {
    const trimmedLine = userLine.trim();

    if (!trimmedLine) {
      finalLines.push("");
      continue;
    }

    if (trimmedLine.length <= charsPerCell) {
      finalLines.push(trimmedLine);
      continue;
    }

    const words = trimmedLine.split(/\s+/);
    let currentLine = "";

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;

      if (testLine.length <= charsPerCell) {
        currentLine = testLine;
      } else {
        if (currentLine) {
          finalLines.push(currentLine);
        }
        currentLine = word;
      }
    }

    if (currentLine) {
      finalLines.push(currentLine);
    }
  }

  console.log(
    `📝 Generated ${finalLines.length} lines after respecting Enter keys`,
  );

  for (let i = 0; i < Math.min(finalLines.length, maxRows); i++) {
    const cellAddr = `${startCol}${startRow + i}`;
    const cell = ws.getCell(cellAddr);
    cell.value = finalLines[i];
    cell.alignment = { wrapText: false, vertical: "top", horizontal: "left" };
    cell.font = { name: "Arial", size: 10 };
    console.log(
      `✅ Wrote to ${cellAddr}: "${finalLines[i].substring(0, 40)}..."`,
    );
  }

  for (let i = finalLines.length; i < maxRows; i++) {
    const cellAddr = `${startCol}${startRow + i}`;
    ws.getCell(cellAddr).value = "";
  }

  console.log(
    `✅ writeTextInMultipleCells: Done! Wrote ${Math.min(
      finalLines.length,
      maxRows,
    )} lines`,
  );
}

async function exportToExcel(formData: MedicalRetiroFormData) {
  const resp = await fetch("/Form. HCU 079 - 2017 (ER) P Oc.xlsx");
  if (!resp.ok)
    throw new Error("No se pudo cargar /Form. HCU 079 - 2017 (ER) P Oc.xlsx");
  const ab = await resp.arrayBuffer();

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(ab);
  const ws = wb.getWorksheet(1);

  const set = (addr: string | undefined, val: any) => {
    if (!addr) return;
    ws.getCell(addr).value = val ?? "";
  };

  set(CELL.formularioN, formData.formularioN);

  set(CELL.institucionSistema, formData.institucionSistema);
  set(CELL.establecimientoSaludEmpresa, formData.establecimientoSaludEmpresa);
  set(CELL.unicodigo, formData.unicodigo);
  set(CELL.apellidos, formData.apellidos);
  set(CELL.nombres, formData.nombres);

  set(CELL.sexo, formData.sexo);

  if (formData.sexo === "F") {
    set(MARKS.sexo_F, "X");
    set(MARKS.sexo_M, "");
  } else if (formData.sexo === "M") {
    set(MARKS.sexo_F, "");
    set(MARKS.sexo_M, "X");
  } else {
    set(MARKS.sexo_F, "");
    set(MARKS.sexo_M, "");
  }

  set(CELL.cedula, formData.cedula);
  setDate(ws, CELL.fechaExamen, formData.fechaExamen);

  set(CELL.edad, formData.edad);
  setDate(ws, CELL.fechaUltimoLaboral, formData.fechaUltimoLaboral);
  setDate(ws, CELL.fechaReingreso, formData.fechaReingreso);
  set(CELL.total, formData.total);
  set(CELL.causaSalida, formData.causaSalida);

  // DATOS CLÍNICOS - A12 hasta A15 (4 rows) with 230 chars
  console.log("🔵 About to write datosClinicos:", formData.datosClinicos);
  writeTextInMultipleCells(ws, "A", 12, formData.datosClinicos || "", 230, 4);

  const start = CELL.examenesStart;
  if (start) {
    for (let i = 0; i < formData.examenes.length; i++) {
      const r = formData.examenes[i];
      const rowIdx = start.row + i;
      ws.getCell(rowIdx, start.colExamen).value = r?.examen ?? "";
      const cFecha = ws.getCell(rowIdx, start.colFecha);
      const dt = isoToDate(r?.fecha);
      if (dt) {
        cFecha.value = dt;
        cFecha.numFmt = "dd/mm/yyyy";
      } else {
        cFecha.value = r?.fecha ?? "";
      }
      ws.getCell(rowIdx, start.colResultado).value = r?.resultado ?? "";
    }
  }
  set(CELL.resultadosObservaciones, formData.resultadosObservaciones);

  set(CELL.efrObservaciones, formData.efrObservaciones);

  const startDiag = CELL.diagnoticosStart;
  if (startDiag) {
    for (let i = 0; i < formData.diagnosticos.length; i++) {
      const r = formData.diagnosticos[i];
      const rowIdx = startDiag.row + i;
      ws.getCell(rowIdx, startDiag.colDiagnostico).value = r?.descripcion ?? "";
      ws.getCell(rowIdx, startDiag.colCIE).value = r?.cie ?? "";
      ws.getCell(rowIdx, startDiag.colOIT).value = r?.oit ?? "";
      ws.getCell(rowIdx, startDiag.colPresuntivo).value = r?.presuntivo ?? "";
      ws.getCell(rowIdx, startDiag.colDInicial).value = r?.defInicial ?? "";
      ws.getCell(rowIdx, startDiag.colDInicialCL).value = r?.defInicialCL ?? "";
      ws.getCell(rowIdx, startDiag.colDControl).value = r?.defControl ?? "";
    }
  }

  if (formData.aptitud === "APTO_PARA_EL_CARGO") {
    set(CELL.apto, "X");
  } else if (formData.aptitud === "APTO_EN_OBSERVACION") {
    set(CELL.aptoOnservacion, "X");
  } else if (formData.aptitud === "APTO_CON_LIMITACIONES") {
    set(CELL.aptoLimitado, "X");
  } else if (formData.aptitud === "NO_APTO") {
    set(CELL.noApto, "X");
  }

  set(CELL.tipoObservacion, formData.tipoObservacion);
  set(CELL.tipoLimitacion, formData.tipoLimitacion);

  set(CELL.observacionEstadoActual, formData.observacionEstadoActual);

  setDate(ws, CELL.fechaAtencion, formData.fechaAtencion);
  set(CELL.horaAtencion, formData.horaAtencion);
  set(CELL.profesionalNombres, formData.profesionalNombres);
  set(CELL.profesionalCodigo, formData.profesionalCodigo);

  set(CELL.thNombreApellido, formData.thNombreApellido);

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `MSP-079_${formData.nombres || "formulario"}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function MedicalRetiroForm() {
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

  const [formData, setFormData] = useState<MedicalRetiroFormData>(() => {
    const defaultData = {
      formularioN: "",
      institucionSistema: "EP - EMA",
      establecimientoSaludEmpresa: "EP - EMA",
      unicodigo: "34018",
      apellidos: "",
      nombres: "",
      sexo: "",
      cedula: "",
      fechaExamen: new Date().toISOString().split("T")[0],
      edad: "",
      fechaUltimoLaboral: "",
      fechaReingreso: "",
      total: "",
      causaSalida: "",
      datosClinicos: "",
      resultadosObservaciones: "",
      aptitud: "",
      observacionEstadoActual: "",
      accidentesEspecificar: "",
      accidentesFecha: "",
      accidentesObservaciones: "",
      accidentesNoReportadoDetalle: "",
      enfReportadoIESS: "",
      enfEspecificar: "",
      enfFecha: "",
      enfObservaciones: "",
      enfNoReportadoDetalle: "",
      presionArterial: "",
      temperatura: "",
      fc: "",
      spo2: "",
      fr: "",
      peso: "",
      talla: "",
      imc: "",
      perimetroAbdominal: "",
      efr: makeEmptyEFR(),
      efrObservaciones: "",
      examenes: [newExamenRow()],
      diagnosticos: [newDiagnosticRow()],
      examenesObservaciones: "",
      condicionSalida: "",
      detalleEstadoSalud: "",
      fechaAtencion: "",
      horaAtencion: "",
      profesionalNombres: "Martha Lorena Núñez Balladares",
      profesionalCodigo: "MSP L42 F118 N 352",
      thNombreApellido: "",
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
              nombres: patientData.nombres ?? "",
              apellidos: patientData.apellidos ?? "",
              cedula: patientData.cedula ?? "",
              sexo:
                patientData.genero === "Masculino"
                  ? "M"
                  : patientData.genero === "Femenino"
                    ? "F"
                    : "",
              formularioN: prev.formularioN || "1",
            }));

            setResolviendoIds(false);
            return;
          } catch (error) {
            console.error("Error al parsear datos de sessionStorage:", error);
          }
        }

        // SOLO SI NO HAY DATOS EN SESSIONSTORAGE, LLAMAR A LA API
        let patientId: string | undefined;
        if (cedula || (formData && formData.cedula)) {
          const paciente = await loadPatientByCedulaWithFormStats(
            cedula || formData.cedula,
            "MSP-079",
            doctorId ?? "",
          );
          patientId =
            paciente?.id ?? paciente?.data?.id ?? paciente?.patient?.id;

          if (paciente) {
            setFormData((prev) => ({
              ...prev,
              nombres: `${paciente.nombres ?? ""}`,
              apellidos: `${paciente.apellidos ?? ""}`,
              cedula: `${paciente.cedula ?? ""}`,
              sexo: `${
                paciente.genero === "Masculino"
                  ? "M"
                  : paciente.genero === "Femenino"
                    ? "F"
                    : ""
              }`,
              formularioN:
                prev.formularioN ||
                (paciente.siguienteNumeroFormulario?.toString() ?? ""),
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setField = <K extends keyof MedicalRetiroFormData>(
    key: K,
    value: MedicalRetiroFormData[K],
  ) => setFormData((p) => ({ ...p, [key]: value }));

  const handleChange =
    (key: keyof MedicalRetiroFormData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setField(key, (e.target as HTMLInputElement).value as any);

  const setEFR = (region: string, v: CP_SP) =>
    setFormData((p) => ({ ...p, efr: { ...p.efr, [region]: v } }));

  const addExamen = () =>
    setFormData((p) => ({ ...p, examenes: [...p.examenes, newExamenRow()] }));

  const removeExamen = (id: string) =>
    setFormData((p) => ({
      ...p,
      examenes: p.examenes.filter((r) => r.id !== id),
    }));

  const handleExamenChange =
    (id: string, field: keyof ExamenFila) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setFormData((p) => ({
        ...p,
        examenes: p.examenes.map((r) =>
          r.id === id ? { ...r, [field]: e.target.value } : r,
        ),
      }));

  const addDiagnostico = () =>
    setFormData((p) => ({
      ...p,
      diagnosticos: [...p.diagnosticos, newDiagnosticRow()],
    }));

  const removeDiagnostico = (id: string) =>
    setFormData((p) => ({
      ...p,
      diagnosticos: p.diagnosticos.filter((r) => r.id !== id),
    }));

  const handleDiagnosticoChange =
    (id: string, field: keyof DiagnosticFila) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setFormData((p) => ({
        ...p,
        diagnosticos: p.diagnosticos.map((r) =>
          r.id === id ? { ...r, [field]: e.target.value } : r,
        ),
      }));

  const {
    isLoading,
    error: errorRegisterCompleteForm,
    registerCompleteForm,
    updateCompleteForm,
  } = useCompleteForms();

  const MEDICAL_RECORD_ID = "1";
  const MSP_FORM_ID = "e8608e76-7edf-11f0-ba51-ca28c7cd5b59";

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
      medical_record_id: MEDICAL_RECORD_ID,
      msp_form_id: MSP_FORM_ID,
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
      toast.success("Formulario guardado");
      clearFormSessionStorage();
      handleCancel();
    } else
      toast.error(
        errorRegisterCompleteForm || "Error al registrar el formulario",
      );
  };

  const [isExporting, setIsExporting] = useState(false);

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
        medical_record_id: MEDICAL_RECORD_ID,
        msp_form_id: MSP_FORM_ID,
        patient_id: ids.patientId,
        doctor_id: ids.doctorId,
        data: JSON.stringify(formData),
        file_url: "",
      };

      let response;

      if (idForm) {
        response = await updateCompleteForm(idForm, payload);
      }
      response = await registerCompleteForm(payload);

      setIsSavingData(false);

      if (!response) {
        toast.error(
          errorRegisterCompleteForm || "Error al registrar el formulario",
        );
        return;
      }
      toast.success("Formulario guardado");
      clearFormSessionStorage();
      handleCancel();

      await exportToExcel(formData);
      toast.success("Excel descargado");
    } catch (err) {
      console.error(err);
      toast.error("Ocurrió un error al guardar o exportar");
    } finally {
      setIsExporting(false);
    }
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
                  Formulario de evaluación de reintegro
                </h1>
                <p className="text-sm text-gray-600 font-medium">
                  EMPRESA PÚBLICA - EMPRESA MUNICIPAL MERCADO MAYORISTA AMBATO
                  (EP-EMA)
                </p>
                <p className="text-xs text-gray-500">
                  SNS - MSP / Form. HCU 079 / 2019
                </p>
              </div>
            </div>

            <div className="text-right">
              <Label className="text-gray-700 font-medium">FORMULARIO N°</Label>
              <Input
                value={formData.formularioN}
                onChange={handleChange("formularioN")}
                className="mt-1 w-28 border-gray-300 focus:border-green-500 text-center"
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
                    1. INSTITUCIÓN DEL SISTEMA
                  </Label>
                  <Input
                    value={formData.institucionSistema}
                    onChange={handleChange("institucionSistema")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    2. ESTABLECIMIENTO DE SALUD - EMPRESA
                  </Label>
                  <Input
                    value={formData.establecimientoSaludEmpresa}
                    onChange={handleChange("establecimientoSaludEmpresa")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    3. UNICÓDIGO
                  </Label>
                  <Input
                    value={formData.unicodigo}
                    onChange={handleChange("unicodigo")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label className="text-gray-700 font-medium">
                    4. APELLIDOS
                  </Label>
                  <Input
                    value={formData.apellidos}
                    onChange={handleChange("apellidos")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2 md:col-span-2">
                  <Label className="text-gray-700 font-medium">
                    5. NOMBRES
                  </Label>
                  <Input
                    value={formData.nombres}
                    onChange={handleChange("nombres")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    6. SEXO (F/M)
                  </Label>
                  <Select
                    value={formData.sexo}
                    onValueChange={(v: "F" | "M") => setField("sexo", v)}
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
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    7. CÉDULA DE IDENTIDAD
                  </Label>
                  <Input
                    value={formData.cedula}
                    onChange={handleChange("cedula")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    8. FECHA DEL EXAMEN
                  </Label>
                  <Input
                    type="date"
                    value={formData.fechaExamen}
                    onChange={handleChange("fechaExamen")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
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
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    1. EDAD (AÑOS)
                  </Label>
                  <Input
                    value={formData.edad}
                    onChange={handleChange("edad")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    2. FECHA DEL ÚLTIMO DÍA LABORAL
                  </Label>
                  <Input
                    type="date"
                    value={formData.fechaUltimoLaboral}
                    onChange={handleChange("fechaUltimoLaboral")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    3. FECHA DE REINGRESO
                  </Label>
                  <Input
                    type="date"
                    value={formData.fechaReingreso}
                    onChange={handleChange("fechaReingreso")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    4. TOTAL (DÍAS)
                  </Label>
                  <Input
                    value={formData.total}
                    onChange={handleChange("total")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    5. CAUSA DE SALIDA
                  </Label>
                  <Input
                    value={formData.causaSalida}
                    onChange={handleChange("causaSalida")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200">
              <CardTitle className="text-green-800">
                C. DATOS CLÍNICOS DE IMPORTANCIA
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="space-y-2">
                <Textarea
                  value={formData.datosClinicos}
                  onChange={handleChange("datosClinicos")}
                  className="border-gray-300 focus:border-green-500 min-h-24"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200">
              <CardTitle className="text-green-800">
                D. RESULTADOS DE EXÁMENES (IMAGEN, LABORATORIO Y OTROS)
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="border border-gray-200 rounded-md overflow-hidden">
                <div className="grid grid-cols-12 bg-green-50 border-b border-gray-200 text-sm font-semibold text-gray-700">
                  <div className="col-span-5 p-2">1. EXAMEN</div>
                  <div className="col-span-3 p-2">2. FECHA (dd/mm/aaaa)</div>
                  <div className="col-span-3 p-2">3. RESULTADO</div>
                  <div className="col-span-1 p-2 text-center">—</div>
                </div>
                {formData.examenes.map((row) => (
                  <div
                    key={row.id}
                    className="grid grid-cols-12 border-b border-gray-100"
                  >
                    <div className="col-span-5 p-2">
                      <Input
                        value={row.examen}
                        onChange={handleExamenChange(row.id, "examen")}
                        className="border-gray-300 focus:border-green-500"
                      />
                    </div>
                    <div className="col-span-3 p-2">
                      <Input
                        type="date"
                        value={row.fecha}
                        onChange={handleExamenChange(row.id, "fecha")}
                        className="border-gray-300 focus:border-green-500"
                      />
                    </div>
                    <div className="col-span-3 p-2">
                      <Input
                        value={row.resultado}
                        onChange={handleExamenChange(row.id, "resultado")}
                        className="border-gray-300 focus:border-green-500"
                      />
                    </div>
                    <div className="col-span-1 p-2 flex items-center justify-center">
                      <Button
                        type="button"
                        variant="outline"
                        className="text-red-600"
                        onClick={() => removeExamen(row.id)}
                      >
                        ✕
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {formData.examenes.length < 5 && (
                <div className="flex justify-between">
                  <Button
                    type="button"
                    onClick={addExamen}
                    className="bg-blue-700 hover:bg-blue-600 text-white"
                  >
                    + Agregar examen
                  </Button>
                </div>
              )}

              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">
                  OBSERVACIONES
                </Label>
                <Textarea
                  value={formData.resultadosObservaciones}
                  onChange={handleChange("resultadosObservaciones")}
                  className="border-gray-300 focus:border-green-500 min-h-20"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200">
              <CardTitle className="text-green-800">E. DIAGNÓSTICO</CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="border border-gray-200 rounded-md overflow-hidden">
                <div className="grid grid-cols-10 bg-green-50 border-b border-gray-200 text-sm font-semibold text-gray-700">
                  <div className="col-span-3 p-2">
                    1. DESCRIPCIÓN DEL DIAGNÓSTICO
                  </div>
                  <div className="col-span-2 p-2 text-center">
                    2. REGISTRO DEL CÓDIGO
                  </div>
                  <div className="col-span-4 p-2 text-center">
                    3. CONDICIÓN DEL DIAGNÓSTICO
                  </div>
                  <div className="col-span-1 p-2 text-center">—</div>
                </div>

                <div className="grid grid-cols-10 bg-green-50 border-b border-gray-200 text-xs font-medium text-gray-600">
                  <div className="col-span-3 p-2"></div>
                  <div className="col-span-1 p-2 text-center">CIE</div>
                  <div className="col-span-1 p-2 text-center">OIT</div>
                  <div className="col-span-1 p-2 text-center">Presuntivo</div>
                  <div className="col-span-1 p-2 text-center">Def. Inicial</div>
                  <div className="col-span-1 p-2 text-center">
                    Def. Inicial C.L.
                  </div>
                  <div className="col-span-1 p-2 text-center">Def. Control</div>
                  <div className="col-span-1 p-2"></div>
                </div>

                {formData.diagnosticos.map((row) => (
                  <MSP079DiagnosticRow
                    key={row.id}
                    descripcion={row.descripcion}
                    cie={row.cie}
                    oit={row.oit} // ← AGREGAR ESTA LÍNEA
                    presuntivo={row.presuntivo}
                    defInicial={row.defInicial}
                    defInicialCL={row.defInicialCL}
                    defControl={row.defControl}
                    onDescripcionChange={(value) =>
                      handleDiagnosticoChange(
                        row.id,
                        "descripcion",
                      )({
                        target: { value },
                      } as any)
                    }
                    onCieChange={(value) =>
                      handleDiagnosticoChange(
                        row.id,
                        "cie",
                      )({
                        target: { value },
                      } as any)
                    }
                    onOitChange={(
                      value, // ← AGREGAR ESTA FUNCIÓN
                    ) =>
                      handleDiagnosticoChange(
                        row.id,
                        "oit",
                      )({
                        target: { value },
                      } as any)
                    }
                    onPresuntivoChange={(value) =>
                      handleDiagnosticoChange(
                        row.id,
                        "presuntivo",
                      )({
                        target: { value },
                      } as any)
                    }
                    onDefInicialChange={(value) =>
                      handleDiagnosticoChange(
                        row.id,
                        "defInicial",
                      )({
                        target: { value },
                      } as any)
                    }
                    onDefInicialCLChange={(value) =>
                      handleDiagnosticoChange(
                        row.id,
                        "defInicialCL",
                      )({
                        target: { value },
                      } as any)
                    }
                    onDefControlChange={(value) =>
                      handleDiagnosticoChange(
                        row.id,
                        "defControl",
                      )({
                        target: { value },
                      } as any)
                    }
                    onRemove={() => removeDiagnostico(row.id)}
                  />
                ))}
              </div>

              {formData.diagnosticos.length < 3 && (
                <div className="flex justify-between">
                  <Button
                    type="button"
                    onClick={addDiagnostico}
                    className="bg-blue-700 hover:bg-blue-600 text-white"
                  >
                    + Agregar diagnóstico
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200">
              <CardTitle className="text-green-800">
                F. APTITUD PARA EL TRABAJO
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-2">
              <p className="text-gray-700">
                Seleccione la aptitud para el trabajo correspondiente:
              </p>

              <div className="flex flex-wrap gap-4 mt-2">
                {[
                  ["APTO PARA EL CARGO", "APTO_PARA_EL_CARGO"],
                  ["APTO EN OBSERVACIÓN PARA EL CARGO", "APTO_EN_OBSERVACION"],
                  [
                    "APTO CON LIMITACIONES PARA EL CARGO",
                    "APTO_CON_LIMITACIONES",
                  ],
                  ["NO APTO PARA EL CARGO", "NO_APTO"],
                ].map(([label, val]) => (
                  <label
                    key={val}
                    className="flex items-center gap-1 text-gray-700 whitespace-nowrap"
                  >
                    <input
                      type="radio"
                      name="aptitud"
                      checked={formData.aptitud === val}
                      onChange={() => setField("aptitud", val)}
                    />
                    <span className="font-medium text-sm">{label}</span>
                  </label>
                ))}
              </div>

              <div className="space-y-2 mt-4">
                <Label className="text-gray-700 font-medium">
                  Tipo de observación (si la hubiere)
                </Label>
                <Textarea
                  value={formData.tipoObservacion}
                  onChange={handleChange("tipoObservacion")}
                  className="border-gray-300 focus:border-green-500 min-h-24"
                />
              </div>

              <div className="space-y-2 mt-2">
                <Label className="text-gray-700 font-medium">
                  Tipo de limitación (si la hubiere)
                </Label>
                <Textarea
                  value={formData.tipoLimitacion}
                  onChange={handleChange("tipoLimitacion")}
                  className="border-gray-300 focus:border-green-500 min-h-24"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200">
              <CardTitle className="text-green-800">
                G. OBSERVACIONES (DETALLAR EL ESTADO ACTUAL DE SALUD DEL
                TRABAJADOR)
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <Textarea
                value={formData.observacionEstadoActual}
                onChange={handleChange("observacionEstadoActual")}
                className="border-gray-300 focus:border-green-500 min-h-28"
              />
              <p className="text-sm text-gray-600 italic mt-4">
                CERTIFICO QUE LO ANTERIORMENTE EXPRESADO EN RELACIÓN A MI ESTADO
                DE SALUD ES VERDAD. SE ME HA INFORMADO MI ESTADO ACTUAL DE SALUD
                Y LAS RECOMENDACIONES PERTINENTES.
              </p>
            </CardContent>
          </Card>

          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200">
              <CardTitle className="text-green-800">
                H. DATOS DEL PROFESIONAL
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    1. FECHA DE ATENCIÓN
                  </Label>
                  <Input
                    type="date"
                    value={formData.fechaAtencion}
                    onChange={handleChange("fechaAtencion")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">2. HORA</Label>
                  <Input
                    type="time"
                    value={formData.horaAtencion}
                    onChange={handleChange("horaAtencion")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2 md:col-span-1">
                  <Label className="text-gray-700 font-medium">
                    3. NOMBRES Y APELLIDOS
                  </Label>
                  <Input
                    value={formData.profesionalNombres}
                    onChange={handleChange("profesionalNombres")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">4. CÓDIGO</Label>
                  <Input
                    value={formData.profesionalCodigo}
                    onChange={handleChange("profesionalCodigo")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    5. FIRMA Y SELLO
                  </Label>
                  <div className="border-2 border-dashed border-gray-300 h-28 rounded-md flex items-center justify-center text-gray-400">
                    Espacio para firma y sello del profesional
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    J. FIRMA DEL TRABAJADOR
                  </Label>
                  <div className="border-2 border-dashed border-gray-300 h-28 rounded-md flex items-center justify-center text-gray-400">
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
              className="bg-green-700 hover:bg-green-600 text-white px-8 py-3 shadow-md"
            >
              <Save className="w-5 h-5 mr-2" />
              Guardar Formulario
            </Button>
            <Button
              type="button"
              onClick={handleSaveAndExport}
              disabled={isLoading || resolviendoIds || isExporting}
              className="bg-blue-700 hover:bg-blue-600 text-white px-8 py-3 shadow-md disabled:opacity-60"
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
