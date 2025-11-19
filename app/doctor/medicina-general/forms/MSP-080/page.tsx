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
import { toast } from "sonner";
import { useSearchParams, useParams } from "next/navigation";
import { useRouter as Rout } from "next/navigation";

import { usePatients } from "@/src/presentation/hooks/usePatients";
import { useAuth } from "@/src/presentation/hooks/useAuth";
import { useCompleteForms } from "@/src/presentation/hooks/useCompleteForms";
import { Toaster } from "@/components/ui/sonner";

const MEDICAL_RECORD_ID = "1";
const MSP_FORM_ID = "e8609741-7edf-11f0-ba51-ca28c7cd5b59";

const MAX_EXAMEN_ROWS = 7;

const CELL = {
  formularioN: "D1",
  institucionSistema: "B4",
  establecimientoSaludEmpresa: "E4",
  unicodigo: "G4",
  apellidos: "I4",
  nombres: "J4",
  sexo: "M4",
  cedula: "O4",
  fechaExamen: "S4",
  cargo: "A7",
  fechaInicioLabores: "D10",
  fechaSalida: "J10",
  tiempo: "Q10",
  accidentesDescripcion: "B15",
  accidentesReportadoIESS_SI: "L15",
  accidentesReportadoIESS_NO: "P15",
  accidentesEspecificar: "N15",
  accidentesFechaY: "S15",
  accidentesFechaM: "T15",
  accidentesFechaD: "U15",
  accidentesObservaciones: "B17",
  accidentesNoReportadoDetalle: "B21",
  enfEspecificar: "N23",
  enfReportadoIESS_SI: "L23",
  enfReportadoIESS_NO: "P23",
  enfFechaY: "S23",
  enfFechaM: "T23",
  enfFechaD: "U23",
  enfObservaciones: "B25",
  enfNoReportadoDetalle: "B29",
  presionArterial: "B33",
  temperatura: "D33",
  fc: "G33",
  spo2: "I33",
  fr: "J33",
  peso: "L33",
  talla: "N33",
  imc: "O33",
  perimetroAbdominal: "S33",
  efrObservaciones: "B48",
  examenesStart: { row: 55, colExamen: 2, colFecha: 6, colResultado: 9 },
  examenesObservaciones: "C62",
  salida_Satisfactorio: "E66",
  salida_NoSatisfactorio: "Q66",
  detalleEstadoSalud: "C70",
  fechaAtencion: "B77",
  horaAtencion: "E77",
  profesionalNombres: "G77",
  profesionalCodigo: "K77",
  thNombreApellido: "C81",
} as const;

type CP_SP = "CP" | "SP" | "";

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

const EFR_MAP: Record<string, { CP: string; SP: string }> = {
  "Piel - Cicatrices": { CP: "C37", SP: "D37" },
  "Piel - Tatuajes": { CP: "C38", SP: "D38" },
  "Piel y Faneras": { CP: "C39", SP: "D39" },
  "Ojos - Párpados": { CP: "C40", SP: "D40" },
  "Ojos - Conjuntivas": { CP: "C41", SP: "D41" },
  "Ojos - Pupilas": { CP: "C42", SP: "D42" },
  "Ojos - Córnea": { CP: "C43", SP: "D43" },
  "Ojos - Movilidad": { CP: "C44", SP: "D44" },
  "Oído - C. auditivo externo": { CP: "G37", SP: "H37" },
  "Oído - Pabellón": { CP: "G38", SP: "H38" },
  "Oído - Tímpanos": { CP: "G39", SP: "H39" },
  "Oro faringe - Labios": { CP: "G40", SP: "H40" },
  "Oro faringe - Lengua": { CP: "G41", SP: "H41" },
  "Oro faringe - Faringe": { CP: "G42", SP: "H42" },
  "Oro faringe - Amígdalas": { CP: "G43", SP: "H43" },
  "Oro faringe - Dentadura": { CP: "G44", SP: "H44" },
  "Nariz - Tabique": { CP: "K37", SP: "L37" },
  "Nariz - Cornetes": { CP: "K38", SP: "L38" },
  "Nariz - Mucosas": { CP: "K39", SP: "L39" },
  "Senos paranasales": { CP: "K40", SP: "L40" },
  "Cuello - Tiroides/masas": { CP: "K41", SP: "L41" },
  "Cuello - Movilidad": { CP: "K42", SP: "L42" },
  "Torso - Mamas": { CP: "K43", SP: "L43" },
  Corazón: { CP: "K44", SP: "L44" },
  "Torso - Pulmones": { CP: "O37", SP: "P37" },
  "Parrilla Costal": { CP: "O38", SP: "P38" },
  "Abdomen - Vísceras": { CP: "O39", SP: "P39" },
  "Pared abdominal": { CP: "O40", SP: "P40" },
  Flexibilidad: { CP: "O41", SP: "P41" },
  "Columna - Desviación": { CP: "O42", SP: "P42" },
  Dolor: { CP: "O43", SP: "P43" },
  "Pelvis - Pelvis": { CP: "T37", SP: "U37" },
  Genitales: { CP: "T38", SP: "U38" },
  Vascular: { CP: "T39", SP: "U39" },
  "Miembros superiores": { CP: "T40", SP: "U40" },
  "Miembros inferiores": { CP: "T41", SP: "U41" },
  "Neurológico - Fuerza": { CP: "T42", SP: "U42" },
  "Neurológico - Sensibilidad": { CP: "T43", SP: "U43" },
  Marcha: { CP: "T44", SP: "U44" },
  Reflejos: { CP: "T45", SP: "U45" },
};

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
  iso?: string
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
function setDateYMD(
  ws: ExcelJS.Worksheet,
  yAddr?: string,
  mAddr?: string,
  dAddr?: string,
  iso?: string
) {
  const yCell = yAddr ? ws.getCell(yAddr) : null;
  const mCell = mAddr ? ws.getCell(mAddr) : null;
  const dCell = dAddr ? ws.getCell(dAddr) : null;
  if (yCell) yCell.value = "";
  if (mCell) mCell.value = "";
  if (dCell) dCell.value = "";
  if (!iso) return;
  const dt = isoToDate(iso);
  if (dt) {
    if (yCell) {
      yCell.value = dt.getFullYear();
      yCell.numFmt = "0000";
    }
    if (mCell) {
      mCell.value = dt.getMonth() + 1;
      mCell.numFmt = "00";
    }
    if (dCell) {
      dCell.value = dt.getDate();
      dCell.numFmt = "00";
    }
    return;
  }
  let y = "",
    m = "",
    d = "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) [y, m, d] = iso.split("-");
  else if (/^\d{2}\/\d{2}\/\d{4}$/.test(iso)) {
    const [dd, mm, yyyy] = iso.split("/");
    y = yyyy;
    m = mm;
    d = dd;
  }
  if (yCell) yCell.value = y;
  if (mCell) mCell.value = m;
  if (dCell) dCell.value = d;
}

interface ExamenFila {
  id: string;
  examen: string;
  fecha: string;
  resultado: string;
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
  cargo: string;
  fechaInicioLabores: string;
  fechaSalida: string;
  tiempo: string;
  accidentesDescripcion: string;
  accidentesReportadoIESS: "SI" | "NO" | "";
  accidentesEspecificar: string;
  accidentesFecha: string;
  accidentesObservaciones: string;
  accidentesNoReportadoDetalle: string;
  enfReportadoIESS: "SI" | "NO" | "";
  enfEspecificar: string;
  enfFecha: string;
  enfObservaciones: string;
  enfNoReportadoDetalle: string;
  presionArterial: string;
  temperatura: string;
  fc: string;
  spo2: string;
  fr: string;
  peso: string;
  talla: string;
  imc: string;
  perimetroAbdominal: string;
  efr: Record<string, CP_SP>;
  efrObservaciones: string;
  examenes: ExamenFila[];
  examenesObservaciones: string;
  condicionSalida: "SATISFACTORIO" | "NO_SATISFACTORIO" | "";
  detalleEstadoSalud: string;
  fechaAtencion: string;
  horaAtencion: string;
  profesionalNombres: string;
  profesionalCodigo: string;
  thNombreApellido: string;
}

function makeEmptyEFR(): Record<string, CP_SP> {
  const o: Record<string, CP_SP> = {};
  REGIONES_EFR.forEach((r) => (o[r] = ""));
  return o;
}
function newExamenRow(): ExamenFila {
  return { id: crypto.randomUUID(), examen: "", fecha: "", resultado: "" };
}

async function exportToExcel(formData: MedicalRetiroFormData) {
  const resp = await fetch("/MSP-080.xlsx");
  if (!resp.ok) throw new Error("No se pudo cargar /MSP-080.xlsx");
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
  set(CELL.cedula, formData.cedula);
  setDate(ws, CELL.fechaExamen, formData.fechaExamen);

  set(CELL.cargo, formData.cargo);
  setDate(ws, CELL.fechaInicioLabores, formData.fechaInicioLabores);
  setDate(ws, CELL.fechaSalida, formData.fechaSalida);
  set(CELL.tiempo, formData.tiempo);

  set(CELL.accidentesDescripcion, formData.accidentesDescripcion);
  set(CELL.accidentesEspecificar, formData.accidentesEspecificar);
  setDateYMD(
    ws,
    CELL.accidentesFechaY,
    CELL.accidentesFechaM,
    CELL.accidentesFechaD,
    formData.accidentesFecha
  );
  set(CELL.accidentesObservaciones, formData.accidentesObservaciones);
  set(CELL.accidentesNoReportadoDetalle, formData.accidentesNoReportadoDetalle);
  set(
    CELL.accidentesReportadoIESS_SI,
    formData.accidentesReportadoIESS === "SI" ? "X" : ""
  );
  set(
    CELL.accidentesReportadoIESS_NO,
    formData.accidentesReportadoIESS === "NO" ? "X" : ""
  );

  set(CELL.enfEspecificar, formData.enfEspecificar);
  setDateYMD(
    ws,
    CELL.enfFechaY,
    CELL.enfFechaM,
    CELL.enfFechaD,
    formData.enfFecha
  );
  set(CELL.enfObservaciones, formData.enfObservaciones);
  set(CELL.enfNoReportadoDetalle, formData.enfNoReportadoDetalle);
  set(CELL.enfReportadoIESS_SI, formData.enfReportadoIESS === "SI" ? "X" : "");
  set(CELL.enfReportadoIESS_NO, formData.enfReportadoIESS === "NO" ? "X" : "");

  set(CELL.presionArterial, formData.presionArterial);
  set(CELL.temperatura, formData.temperatura);
  set(CELL.fc, formData.fc);
  set(CELL.spo2, formData.spo2);
  set(CELL.fr, formData.fr);
  set(CELL.peso, formData.peso);
  set(CELL.talla, formData.talla);
  set(CELL.imc, formData.imc);
  set(CELL.perimetroAbdominal, formData.perimetroAbdominal);

  set(CELL.efrObservaciones, formData.efrObservaciones);
  if (formData.efr) {
    for (const region of REGIONES_EFR) {
      const sel = formData.efr[region];
      const coords = EFR_MAP[region];
      if (!coords) continue;
      ws.getCell(coords.CP).value = "";
      ws.getCell(coords.SP).value = "";
      if (sel === "CP") ws.getCell(coords.CP).value = "X";
      if (sel === "SP") ws.getCell(coords.SP).value = "X";
    }
  }

  const start = CELL.examenesStart;
  if (start) {
    for (let i = 0; i < MAX_EXAMEN_ROWS; i++) {
      const rowIdx = start.row + i;
      ws.getCell(rowIdx, start.colExamen).value = "";
      ws.getCell(rowIdx, start.colFecha).value = "";
      ws.getCell(rowIdx, start.colResultado).value = "";
    }
    for (
      let i = 0;
      i < Math.min(formData.examenes.length, MAX_EXAMEN_ROWS);
      i++
    ) {
      const r = formData.examenes[i];
      const rowIdx = start.row + i;
      ws.getCell(rowIdx, start.colExamen).value = r?.examen ?? "";
      const cFecha = ws.getCell(rowIdx, start.colFecha);
      const dt = isoToDate(r?.fecha);
      if (dt) {
        cFecha.value = dt;
        (cFecha as any).numFmt = "dd/mm/yyyy";
      } else {
        cFecha.value = r?.fecha ?? "";
      }
      ws.getCell(rowIdx, start.colResultado).value = r?.resultado ?? "";
    }
  }
  set(CELL.examenesObservaciones, formData.examenesObservaciones);

  set(
    CELL.salida_Satisfactorio,
    formData.condicionSalida === "SATISFACTORIO" ? "X" : ""
  );
  set(
    CELL.salida_NoSatisfactorio,
    formData.condicionSalida === "NO_SATISFACTORIO" ? "X" : ""
  );

  set(CELL.detalleEstadoSalud, formData.detalleEstadoSalud);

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
  a.download = `MSP-080_${formData.nombres || "formulario"}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function MedicalRetiroForm() {
  const searchParams = useSearchParams();
  const params = useParams<{ codigo?: string; cedula?: string }>();
  const { loadPatientByCedulaWithFormStats } = usePatients();
  const { user } = useAuth?.() ?? { user: null };
  const {
    isLoading,
    error: errorRegisterCompleteForm,
    registerCompleteForm,
    updateCompleteForm,
  } = useCompleteForms();

  const [cedula] = useState<string>(
    () => searchParams?.get("cedula") || (params as any)?.cedula || ""
  );

  const [ids, setIds] = useState<{ patientId?: string; doctorId?: string }>({});
  const [resolviendoIds, setResolviendoIds] = useState(true);
  const fetchedRef = useRef(false);
  const [isSavingData, setIsSavingData] = useState(false);

  const [formData, setFormData] = useState<MedicalRetiroFormData>(() => {
    const defaultData = {
      formularioN: "",
      institucionSistema: "",
      establecimientoSaludEmpresa: "",
      unicodigo: "",
      apellidos: "",
      nombres: "",
      sexo: "",
      cedula: cedula || "",
      fechaExamen: "",
      cargo: "",
      fechaInicioLabores: "",
      fechaSalida: "",
      tiempo: "",
      accidentesDescripcion: "",
      accidentesReportadoIESS: "",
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
      examenesObservaciones: "",
      condicionSalida: "",
      detalleEstadoSalud: "",
      fechaAtencion: new Date().toISOString().split("T")[0],
      horaAtencion: "",
      profesionalNombres: "",
      profesionalCodigo: "",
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

        let patientId: string | undefined;
        if (cedula || (formData && formData.cedula)) {
          const paciente = await loadPatientByCedulaWithFormStats(
            cedula || formData.cedula,
            "MSP-080",
            doctorId ?? ""
          );
          patientId =
            paciente?.id ?? paciente?.data?.id ?? paciente?.patient?.id;

          if (paciente) {
            const nombres = `${paciente.nombres ?? ""}`.trim();
            const apellidos = `${paciente.apellidos ?? ""}`.trim();
            setFormData((prev) => ({
              ...prev,
              ...(formData   || {}),   
              nombres: prev.nombres || nombres,
              apellidos: prev.apellidos || apellidos,
              cedula: prev.cedula || paciente.cedula || prev.cedula,
              sexo:
                paciente.genero === "Masculino"
                  ? "M"
                  : paciente.genero === "Femenino"
                  ? "F"
                  : "",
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
  }, []);

  const setField = <K extends keyof MedicalRetiroFormData>(
    key: K,
    value: MedicalRetiroFormData[K]
  ) => setFormData((p) => ({ ...p, [key]: value }));

  const handleChange =
    (key: keyof MedicalRetiroFormData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setField(key, (e.target as HTMLInputElement).value as any);

  const setEFR = (region: string, v: CP_SP) =>
    setFormData((p) => ({ ...p, efr: { ...p.efr, [region]: v } }));

  const addExamen = () =>
    setFormData((p) => {
      if (p.examenes.length >= MAX_EXAMEN_ROWS) return p;
      return { ...p, examenes: [...p.examenes, newExamenRow()] };
    });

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
          r.id === id ? { ...r, [field]: e.target.value } : r
        ),
      }));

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
        errorRegisterCompleteForm || "Error al registrar el formulario"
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
      } else {
        response = await registerCompleteForm(payload);
      }

      setIsSavingData(false);

      if (response) toast.success("Formulario guardado");
      else
        toast.error(
          errorRegisterCompleteForm || "Error al registrar el formulario"
        );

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
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="hidden sm:flex w-12 h-12 bg-gradient-to-br from-green-700 to-green-500 rounded-full items-center justify-center shadow-md">
                <FileText className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl md:text-2xl font-bold bg-gradient-to-r from-green-700 to-green-500 bg-clip-text text-transparent">
                  Formulario de evaluación de retiro
                </h1>
                <p className="text-xs sm:text-sm text-gray-600 font-medium">
                  EMPRESA PÚBLICA - EMPRESA MUNICIPAL MERCADO MAYORISTA AMBATO
                  (EP-EMA)
                </p>
                <p className="text-[10px] sm:text-xs text-gray-500">
                  SNS - MSP / Form. HCU 080 / 2019
                </p>
              </div>
            </div>

            <div className="w-full md:w-auto md:text-right">
              <Label className="text-gray-700 font-medium">FORMULARIO N°</Label>
              <Input
                value={formData.formularioN}
                onChange={handleChange("formularioN")}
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
                B. CARGO QUE DESEMPEÑABA
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">
                  RESPONSABLE ADMINISTRATIVA Y COMPRAS PÚBLICAS
                </Label>
                <Input
                  value={formData.cargo}
                  onChange={handleChange("cargo")}
                  className="border-gray-300 focus:border-green-500"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    1. FECHA DE INICIO DE LABORES
                  </Label>
                  <Input
                    type="date"
                    value={formData.fechaInicioLabores}
                    onChange={handleChange("fechaInicioLabores")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    2. FECHA DE SALIDA
                  </Label>
                  <Input
                    type="date"
                    value={formData.fechaSalida}
                    onChange={handleChange("fechaSalida")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">3. TIEMPO</Label>
                  <Input
                    placeholder="e.g. 3 años 2 meses"
                    value={formData.tiempo}
                    onChange={handleChange("tiempo")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200">
              <CardTitle className="text-green-800">
                C. ANTECEDENTES DE TRABAJO
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">
                  1. ACCIDENTES DE TRABAJO (DESCRIPCIÓN)
                </Label>
                <Textarea
                  value={formData.accidentesDescripcion}
                  onChange={handleChange("accidentesDescripcion")}
                  className="border-gray-300 focus:border-green-500 min-h-24"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    FUE REPORTADO AL INSTITUTO DE SEGURIDAD SOCIAL
                    CORRESPONDIENTE
                  </Label>
                  <Select
                    value={formData.accidentesReportadoIESS}
                    onValueChange={(v: "SI" | "NO") =>
                      setField("accidentesReportadoIESS", v)
                    }
                  >
                    <SelectTrigger className="border-gray-300 focus:border-green-500">
                      <SelectValue placeholder="Seleccione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SI">SI</SelectItem>
                      <SelectItem value="NO">NO</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    ESPECIFICAR
                  </Label>
                  <Input
                    value={formData.accidentesEspecificar}
                    onChange={handleChange("accidentesEspecificar")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">FECHA</Label>
                  <Input
                    type="date"
                    value={formData.accidentesFecha}
                    onChange={handleChange("accidentesFecha")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    Observaciones
                  </Label>
                  <Input
                    value={formData.accidentesObservaciones}
                    onChange={handleChange("accidentesObservaciones")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">
                  Detallar aquí en caso se presuma de algún accidente que no
                  haya sido reportado
                </Label>
                <Textarea
                  value={formData.accidentesNoReportadoDetalle}
                  onChange={handleChange("accidentesNoReportadoDetalle")}
                  className="border-gray-300 focus:border-green-500 min-h-20"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    PRESUNCIÓN DE ENFERMEDADES PROFESIONALES / OCUPACIONALES
                    (con código OIT)
                  </Label>
                  <Select
                    value={formData.enfReportadoIESS}
                    onValueChange={(v: "SI" | "NO") =>
                      setField("enfReportadoIESS", v)
                    }
                  >
                    <SelectTrigger className="border-gray-300 focus:border-green-500">
                      <SelectValue placeholder="Reporte IESS" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SI">SI</SelectItem>
                      <SelectItem value="NO">NO</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    ESPECIFICAR
                  </Label>
                  <Input
                    value={formData.enfEspecificar}
                    onChange={handleChange("enfEspecificar")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">FECHA</Label>
                  <Input
                    type="date"
                    value={formData.enfFecha}
                    onChange={handleChange("enfFecha")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    Observaciones
                  </Label>
                  <Input
                    value={formData.enfObservaciones}
                    onChange={handleChange("enfObservaciones")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">
                  Detallar aquí en caso de que se presuma alguna enfermedad
                  relacionada con el trabajo que no haya sido reportada
                </Label>
                <Textarea
                  value={formData.enfNoReportadoDetalle}
                  onChange={handleChange("enfNoReportadoDetalle")}
                  className="border-gray-300 focus:border-green-500 min-h-20"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200">
              <CardTitle className="text-green-800">
                D. SIGNOS VITALES Y ANTROPOMETRÍA
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  ["1. PRESIÓN ARTERIAL", "presionArterial"],
                  ["2. TEMPERATURA (°C)", "temperatura"],
                  ["3. FRECUENCIA CARDÍACA (LPM)", "fc"],
                  ["4. SATURACIÓN OXÍGENO (%)", "spo2"],
                  ["5. FRECUENCIA RESPIRATORIA", "fr"],
                  ["6. PESO (Kg)", "peso"],
                  ["7. TALLA (m)", "talla"],
                  ["8. ÍNDICE DE MASA CORPORAL (I.M.C.)", "imc"],
                  ["9. PERÍMETRO ABDOMINAL", "perimetroAbdominal"],
                ].map(([label, key]) => (
                  <div key={key as string} className="space-y-2">
                    <Label className="text-gray-700 font-medium">{label}</Label>
                    <Input
                      value={(formData as any)[key as string]}
                      onChange={handleChange(
                        key as keyof MedicalRetiroFormData
                      )}
                      className="border-gray-300 focus:border-green-500"
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200">
              <CardTitle className="text-green-800">
                E. EXAMEN FÍSICO REGIONAL
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <p className="text-sm text-gray-600">
                <b>CP</b> = Con evidencia de patología. <b>SP</b> = Sin
                evidencia de patología.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {REGIONES_EFR.map((region) => (
                  <div
                    key={region}
                    className="border border-gray-200 rounded-md p-3 bg-white/80"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">
                        {region}
                      </span>
                      <div className="flex items-center gap-4">
                        <label className="flex items-center gap-1 text-gray-700">
                          <input
                            type="checkbox"
                            checked={formData.efr[region] === "CP"}
                            onChange={() =>
                              setEFR(
                                region,
                                formData.efr[region] === "CP" ? "" : "CP"
                              )
                            }
                          />
                          <span className="text-xs">CP</span>
                        </label>
                        <label className="flex items-center gap-1 text-gray-700">
                          <input
                            type="checkbox"
                            checked={formData.efr[region] === "SP"}
                            onChange={() =>
                              setEFR(
                                region,
                                formData.efr[region] === "SP" ? "" : "SP"
                              )
                            }
                          />
                          <span className="text-xs">SP</span>
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">
                  OBSERVACIONES
                </Label>
                <Textarea
                  value={formData.efrObservaciones}
                  onChange={handleChange("efrObservaciones")}
                  className="border-gray-300 focus:border-green-500 min-h-24"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200">
              <CardTitle className="text-green-800">
                F. RESULTADOS DE EXÁMENES (IMAGEN, LABORATORIO Y OTROS)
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

              <div className="flex justify-between">
                <Button
                  type="button"
                  onClick={addExamen}
                  disabled={formData.examenes.length >= MAX_EXAMEN_ROWS}
                  className="bg-blue-700 hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white"
                >
                  + Agregar examen
                </Button>
              </div>

              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">
                  4. OBSERVACIONES
                </Label>
                <Textarea
                  value={formData.examenesObservaciones}
                  onChange={handleChange("examenesObservaciones")}
                  className="border-gray-300 focus:border-green-500 min-h-20"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200">
              <CardTitle className="text-green-800">
                G. CONDICIONES DE SALIDA AL MOMENTO DE RETIRO
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-2">
              <p className="text-gray-700">
                Después de la valoración médica ocupacional se certifica las
                condiciones de salud al momento del retiro:
              </p>
              <div className="flex gap-8 mt-2">
                {[
                  ["SATISFACTORIO", "SATISFACTORIO"],
                  ["NO SATISFACTORIO", "NO_SATISFACTORIO"],
                ].map(([label, val]) => (
                  <label
                    key={val}
                    className="flex items-center gap-2 text-gray-700"
                  >
                    <input
                      type="radio"
                      name="condicionSalida"
                      checked={formData.condicionSalida === (val as any)}
                      onChange={() => setField("condicionSalida", val as any)}
                    />
                    <span className="font-medium">{label}</span>
                  </label>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200">
              <CardTitle className="text-green-800">
                H. DETALLE DEL ESTADO DE SALUD DEL TRABAJADOR AL MOMENTO DEL
                RETIRO
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <Textarea
                value={formData.detalleEstadoSalud}
                onChange={handleChange("detalleEstadoSalud")}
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
                I. DATOS DEL PROFESIONAL &nbsp; | &nbsp; J. FIRMA DEL TRABAJADOR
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

          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200">
              <CardTitle className="text-green-800">
                K. RESPONSABLE DE TALENTO HUMANO
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    1. NOMBRE Y APELLIDO
                  </Label>
                  <Input
                    value={formData.thNombreApellido}
                    onChange={handleChange("thNombreApellido")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    2. FIRMA Y SELLO
                  </Label>
                  <div className="border-2 border-dashed border-gray-300 h-24 rounded-md flex items-center justify-center text-gray-400">
                    Espacio para firma y sello
                  </div>
                </div>
              </div>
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
              className="bg-blue-700 hover:bg-blue-600 text-white px-6 py-3 shadow-md disabled:opacity-60 w-full md:w-auto"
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
