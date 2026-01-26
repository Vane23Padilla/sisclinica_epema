"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Download, FileText, Save, Ban, Loader2 } from "lucide-react";
import ExcelJS from "exceljs";
import { toast } from "sonner";
import { useSearchParams, useParams } from "next/navigation";
import { usePatients } from "@/src/presentation/hooks/usePatients";
import { useAuth } from "@/src/presentation/hooks/useAuth";
import { useCompleteForms } from "@/src/presentation/hooks/useCompleteForms";
import { Toaster } from "@/components/ui/sonner";
import { useRouter as Rout } from "next/navigation";
import { ICD10DiagnosisField } from "@/components/ICD10DiagnosisField";

const MEDICAL_RECORD_ID = "1";
const MSP_FORM_ID = "e8607d9d-7edf-11f0-ba51-ca28c7cd5b59";
const CELL = {
  numero: "S1",
  apellPaterno: "B4",
  apellMaterno: "E4",
  nombres: "K4",
  nacionalidad: "P4",
  cedula: "R4",
  direccion: "B6",
  telefono: "R6",
  fechaAtencion: "B8",
  horaAtencion: "C8",
  edad: "D8",
  ocupacion: "P9",
  emergenciaNombre: "B11",
  emergenciaParentesco: "P11",
  emergenciaTelefono: "R11",
  fuenteInfo: "M13",
  grupoRH: "R13",
  motivoConsulta: "D19",
  lugarEvento: "B23",
  fechaEvento: "F23",
  horaEvento: "L23",
  vehiculo: "R23",
  horaDenuncia: "L25",
  custodiaSexual: "S25",
  quemaduraGrado: "C29",
  quemaduraPorcentaje: "F29",
  antGeneral: "B33",
  enfermedadActual: "B40",
  ta: "C52",
  fc: "E52",
  fr: "G52",
  tb: "J52",
  tax: "L52",
  peso: "O52",
  talla: "Q52",
  imc: "S52",
  glasgowOcular: "D53",
  glasgowVerbal: "F53",
  glasgowMotor: "H53",
  glasgowTotal: "J53",
  reaccionPupilar: "N53",
  lleneCapilar: "Q53",
  satO2: "S53",
  examenFisico: "B56",
  analisisProblemas: "M68",
  dxPresuntivo1: "C91",
  ciePresuntivo1: "G91",
  dxPresuntivo2: "C92",
  ciePresuntivo2: "G92",
  dxPresuntivo3: "C93",
  ciePresuntivo3: "G93",
  dxPresuntivo4: "C94",
  ciePresuntivo4: "G94",
  dxDefinitivo1: "K91",
  cieDefinitivo1: "S91",
  dxDefinitivo2: "K92",
  cieDefinitivo2: "S92",
  dxDefinitivo3: "K93",
  cieDefinitivo3: "S93",
  dxDefinitivo4: "K94",
  cieDefinitivo4: "S94",
  planT1: "C97",
  planT2: "C98",
  planT3: "C99",
  planT4: "C100",
  planT5: "C101",
  planT6: "C102",
  planT7: "C103",
  diasIncapacidad: "O106",
  horaSalida: "C107",
  medico: "I107",
} as const;

const MARKS = {
  sexo_F: "E9",
  sexo_M: "F9",
  ec_SOL: "G9",
  ec_CAS: "H9",
  ec_DIV: "I9",
  ec_VIU: "J9",
  ec_UL: "K9",
  inst_SIN: "L9",
  inst_BAS: "M9",
  inst_BACH: "N9",
  inst_SUP: "O9",
  seg_IESS: "R9",
  seg_Otros: "S9",
  lleg_Ambulatorio: "C13",
  lleg_SillaRuedas: "E13",
  lleg_Camilla: "H13",
  cond_Estable: "C17",
  cond_Inestable: "E17",
  cond_ViaAereaLibre: "I17",
  ev_Accidente: "C25",
  ev_Envenenamiento: "E25",
  ev_Violencia: "G25",
  ev_Otro: "I25",
  mk_Alcohol: "C27",
  mk_OtrasSustancias: "E27",
  mk_Sospecha: "H27",
  mk_AbusoFisico: "L27",
  mk_AbusoPsico: "P27",
  mk_AbusoSexual: "S27",
  mk_Picadura: "L29",
  mk_Mordedura: "S29",
  ant_Alergicos_X: "C32",
  ant_Clinicos_X: "E32",
  ant_Trauma_X: "I32",
  ant_Quirurgicos_X: "M32",
  ant_Pediatricos_X: "Q32",
  ant_Otros_X: "S32",
  pd_Biometria: "C87",
  pd_Uroanalisis: "C88",
  pd_Glicemia: "E87",
  pd_PerfilLipidico: "E88",
  pd_FuncionRenal: "H87",
  pd_FuncionHepatica: "I88",
  pd_ECG: "M87",
  pd_Radiografia: "M88",
  pd_Ecografia: "P87",
  pd_Tomografia: "Q88",
  pd_Interconsulta: "S87",
  pd_Otro: "S88",
  sal_Domicilio: "C106",
  sal_Referencia: "E106",
  sal_Estable: "G106",
  sal_Inestable: "J106",
};

export const LESIONES_TOPO = [
  { code: 1, label: "EQUIMOSIS", color: "#ef4444" },
  { code: 2, label: "MACULA", color: "#f59e0b" },
  { code: 3, label: "PUSTULA", color: "#10b981" },
  { code: 4, label: "EXCORIACION", color: "#3b82f6" },
  { code: 5, label: "HERIDA CORTANTE", color: "#a855f7" },
  { code: 6, label: "HERIDA PENETRANTE", color: "#ec4899" },
  { code: 7, label: "FRACTURA CERRADA", color: "#14b8a6" },
  { code: 8, label: "FRACTURA EXPUESTA", color: "#f43f5e" },
  { code: 9, label: "AMPUTACION", color: "#6b7280" },
  { code: 10, label: "DEFORMIDAD O MASA", color: "#84cc16" },
  { code: 11, label: "HERRAGIA", color: "#0ea5e9" },
  { code: 12, label: "QUEMADURA", color: "#eab308" },
  { code: 13, label: "MORDEDURA", color: "#8b5cf6" },
] as const;

// ============ FUNCIONES DE ANÁLISIS DE SIGNOS VITALES ============

// Función para analizar tensión arterial
const analizarTensionArterial = (ta: string) => {
  if (!ta) return null;
  const match = ta.match(/(\d+)\/(\d+)/);
  if (!match) return null;

  const sistolica = parseInt(match[1]);
  const diastolica = parseInt(match[2]);

  if (sistolica >= 180 || diastolica >= 120) {
    return {
      nivel: "crítico",
      texto: `Presión arterial críticamente elevada (${ta})`,
      descripcion: "Crisis hipertensiva - Requiere atención inmediata",
      color: "red",
    };
  } else if (sistolica >= 140 || diastolica >= 90) {
    return {
      nivel: "alto",
      texto: `Presión arterial elevada (${ta})`,
      descripcion: "Por encima del rango normal (>140/90)",
      color: "orange",
    };
  } else if (sistolica >= 130 || diastolica >= 80) {
    return {
      nivel: "elevado",
      texto: `Presión arterial en límite superior (${ta})`,
      descripcion: "Presión arterial elevada (130-139/80-89)",
      color: "yellow",
    };
  } else if (sistolica < 90 || diastolica < 60) {
    return {
      nivel: "bajo",
      texto: `Presión arterial baja (${ta})`,
      descripcion: "Hipotensión - Por debajo del rango normal",
      color: "blue",
    };
  }
  return null;
};

// Función para analizar frecuencia cardíaca
const analizarFrecuenciaCardiaca = (fc: string, edad: string) => {
  if (!fc) return null;
  const valor = parseInt(fc);
  if (isNaN(valor)) return null;

  const edadNum = parseInt(edad) || 30;

  // Adultos (>18 años)
  if (edadNum >= 18) {
    if (valor > 120) {
      return {
        nivel: "crítico",
        texto: `Frecuencia cardíaca muy elevada (${valor} lpm)`,
        descripcion: "Taquicardia severa - Requiere evaluación urgente",
        color: "red",
      };
    } else if (valor > 100) {
      return {
        nivel: "alto",
        texto: `Frecuencia cardíaca elevada (${valor} lpm)`,
        descripcion: "Taquicardia - Por encima del rango normal (60-100 lpm)",
        color: "orange",
      };
    } else if (valor < 50) {
      return {
        nivel: "crítico",
        texto: `Frecuencia cardíaca muy baja (${valor} lpm)`,
        descripcion: "Bradicardia severa - Requiere evaluación",
        color: "red",
      };
    } else if (valor < 60) {
      return {
        nivel: "bajo",
        texto: `Frecuencia cardíaca baja (${valor} lpm)`,
        descripcion: "Bradicardia leve - Por debajo del rango normal",
        color: "blue",
      };
    }
  }
  // Niños y adolescentes
  else if (edadNum >= 12) {
    if (valor > 100 || valor < 60) {
      return {
        nivel: "anormal",
        texto: `FC fuera de rango para edad (${valor} lpm)`,
        descripcion: `Rango esperado para ${edadNum} años: 60-100 lpm`,
        color: "orange",
      };
    }
  } else if (edadNum >= 6) {
    if (valor > 115 || valor < 70) {
      return {
        nivel: "anormal",
        texto: `FC fuera de rango para edad (${valor} lpm)`,
        descripcion: `Rango esperado para ${edadNum} años: 70-115 lpm`,
        color: "orange",
      };
    }
  }

  return null;
};

// Función para analizar frecuencia respiratoria
const analizarFrecuenciaRespiratoria = (fr: string, edad: string) => {
  if (!fr) return null;
  const valor = parseInt(fr);
  if (isNaN(valor)) return null;

  const edadNum = parseInt(edad) || 30;

  if (edadNum >= 18) {
    if (valor > 24) {
      return {
        nivel: "crítico",
        texto: `Frecuencia respiratoria muy elevada (${valor} rpm)`,
        descripcion: "Taquipnea severa - Posible distrés respiratorio",
        color: "red",
      };
    } else if (valor > 20) {
      return {
        nivel: "alto",
        texto: `Frecuencia respiratoria elevada (${valor} rpm)`,
        descripcion: "Taquipnea - Por encima del rango normal (12-20 rpm)",
        color: "orange",
      };
    } else if (valor < 10) {
      return {
        nivel: "crítico",
        texto: `Frecuencia respiratoria muy baja (${valor} rpm)`,
        descripcion: "Bradipnea severa - Requiere evaluación urgente",
        color: "red",
      };
    } else if (valor < 12) {
      return {
        nivel: "bajo",
        texto: `Frecuencia respiratoria baja (${valor} rpm)`,
        descripcion: "Bradipnea - Por debajo del rango normal",
        color: "blue",
      };
    }
  }

  return null;
};

// Función para analizar temperatura
const analizarTemperatura = (temp: string, tipo: "bucal" | "axilar") => {
  if (!temp) return null;
  const valor = parseFloat(temp);
  if (isNaN(valor)) return null;

  const tipoTexto = tipo === "bucal" ? "bucal" : "axilar";

  if (valor >= 39) {
    return {
      nivel: "crítico",
      texto: `Temperatura elevada crítica (${valor}°C ${tipoTexto})`,
      descripcion: "Fiebre alta - Hipertermia que requiere atención",
      color: "red",
    };
  } else if (valor >= 38) {
    return {
      nivel: "alto",
      texto: `Temperatura elevada (${valor}°C ${tipoTexto})`,
      descripcion: "Fiebre - Por encima del rango normal",
      color: "red",
    };
  } else if (valor >= 37.5) {
    return {
      nivel: "elevado",
      texto: `Temperatura ligeramente elevada (${valor}°C ${tipoTexto})`,
      descripcion: "Febrícula - Temperatura subfebril",
      color: "orange",
    };
  } else if (valor < 35) {
    return {
      nivel: "crítico",
      texto: `Temperatura baja (${valor}°C ${tipoTexto})`,
      descripcion: "Hipotermia - Requiere atención inmediata",
      color: "blue",
    };
  } else if (valor < 36) {
    return {
      nivel: "bajo",
      texto: `Temperatura por debajo del rango (${valor}°C ${tipoTexto})`,
      descripcion: "Temperatura corporal baja",
      color: "blue",
    };
  }

  return null;
};

// Función para analizar saturación de oxígeno
const analizarSaturacionO2 = (satO2: string) => {
  if (!satO2) return null;
  const valor = parseInt(satO2);
  if (isNaN(valor)) return null;

  if (valor < 88) {
    return {
      nivel: "crítico",
      texto: `Saturación de O₂ críticamente baja (${valor}%)`,
      descripcion: "Hipoxemia severa - Requiere oxigenoterapia urgente",
      color: "red",
    };
  } else if (valor < 92) {
    return {
      nivel: "alto",
      texto: `Saturación de O₂ baja (${valor}%)`,
      descripcion: "Hipoxemia moderada - Por debajo del rango normal (≥95%)",
      color: "orange",
    };
  } else if (valor < 95) {
    return {
      nivel: "elevado",
      texto: `Saturación de O₂ en límite inferior (${valor}%)`,
      descripcion: "Hipoxemia leve - Monitoreo recomendado",
      color: "yellow",
    };
  }

  return null;
};

// Función para calcular y analizar IMC
const calcularYAnalizarIMC = (peso: string, talla: string) => {
  if (!peso || !talla) return null;

  const pesoNum = parseFloat(peso);
  const tallaNum = parseFloat(talla) / 100;

  if (pesoNum <= 0 || tallaNum <= 0 || isNaN(pesoNum) || isNaN(tallaNum))
    return null;

  const imc = pesoNum / (tallaNum * tallaNum);

  let clasificacion = "";
  let descripcion = "";
  let color = "green";

  if (imc < 16) {
    clasificacion = `IMC muy bajo (${imc.toFixed(1)})`;
    descripcion = "Delgadez severa - Requiere evaluación nutricional";
    color = "red";
  } else if (imc < 18.5) {
    clasificacion = `IMC bajo (${imc.toFixed(1)})`;
    descripcion = "Bajo peso - Riesgo nutricional";
    color = "blue";
  } else if (imc < 25) {
    return null; // Peso normal, no mostrar alerta
  } else if (imc < 27) {
    clasificacion = `IMC ligeramente elevado (${imc.toFixed(1)})`;
    descripcion = "Sobrepeso leve";
    color = "yellow";
  } else if (imc < 30) {
    clasificacion = `IMC elevado (${imc.toFixed(1)})`;
    descripcion = "Sobrepeso - Riesgo para la salud aumentado";
    color = "orange";
  } else if (imc < 35) {
    clasificacion = `IMC muy elevado (${imc.toFixed(1)})`;
    descripcion = "Obesidad Grado I - Riesgo moderado";
    color = "orange";
  } else if (imc < 40) {
    clasificacion = `IMC críticamente elevado (${imc.toFixed(1)})`;
    descripcion = "Obesidad Grado II - Alto riesgo";
    color = "red";
  } else {
    clasificacion = `IMC extremadamente elevado (${imc.toFixed(1)})`;
    descripcion = "Obesidad Grado III (Mórbida) - Riesgo muy alto";
    color = "red";
  }

  return {
    valor: imc.toFixed(1),
    nivel: "anormal",
    texto: clasificacion,
    descripcion: descripcion,
    color,
  };
};

type LesionCode = (typeof LESIONES_TOPO)[number]["code"];

type EstadoCivil = "SOL" | "CAS" | "DIV" | "VIU" | "U-L" | "";
type Instruccion = "SIN" | "BAS" | "BACH" | "SUP" | "";
type FormaLlegada = "AMBULATORIO" | "SILLA" | "CAMILLA" | "";
type CondLlegada = "ESTABLE" | "INESTABLE" | "VIA_AEREA_LIBRE" | "";
type Seguro = "IESS" | "OTROS" | "";
type Intoxicacion = "ALIENTO_ETILICO" | "OTRAS_SUSTANCIAS" | "";
type Violencia =
  | "SOSPECHA"
  | "ABUSO_FISICO"
  | "ABUSO_PSICOLOGICO"
  | "ABUSO_SEXUAL"
  | "";
type OtrosFlag = "PICADURA" | "MORDEDURA" | "";
type TipoEvento = "ACCIDENTE" | "ENVENENAMIENTO" | "VIOLENCIA" | "OTRO" | "";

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
  const cell = ws.getCell(addr);
  const dt = isoToDate(iso);
  if (dt) {
    const serial =
      (Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate()) -
        Date.UTC(1899, 11, 30)) /
      86400000;
    cell.value = Math.floor(serial);
    cell.numFmt = "dd/mm/yyyy";
  } else {
    cell.value = iso ?? "";
    cell.numFmt = "dd/mm/yyyy";
  }
}

function setTime(
  ws: ExcelJS.Worksheet,
  addr: string | undefined,
  hhmm?: string,
) {
  if (!addr) return;
  const cell = ws.getCell(addr);
  const m = (hhmm || "").match(/^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/);
  if (m) {
    const h = Math.min(23, Math.max(0, +m[1]));
    const min = Math.min(59, Math.max(0, +m[2]));
    const s = Math.min(59, Math.max(0, m[3] ? +m[3] : 0));
    const fraction = (h * 3600 + min * 60 + s) / 86400;
    cell.value = fraction;
    cell.numFmt = "hh:mm";
  } else {
    cell.value = hhmm ?? "";
    cell.numFmt = "hh:mm";
  }
}

const set = (ws: ExcelJS.Worksheet, addr: string | undefined, val: any) => {
  if (!addr) return;
  ws.getCell(addr).value = val ?? "";
};

const mark = (ws: ExcelJS.Worksheet, addr: string | undefined, on: boolean) => {
  if (!addr) return;
  ws.getCell(addr).value = on ? "X" : "";
};

async function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = url;
  });
}

async function renderTopografiaConMarcas(
  baseUrl: string,
  marcas: { code: number; xPct: number; yPct: number }[],
): Promise<ArrayBuffer> {
  const img = await loadImage(baseUrl);
  const W = 800;
  const H = Math.round((img.naturalHeight / img.naturalWidth) * W);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);
  ctx.drawImage(img, 0, 0, W, H);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 40px sans-serif";

  for (const m of marcas) {
    const info = LESIONES_TOPO.find((x) => x.code === m.code);
    const cx = (m.xPct / 100) * W;
    const cy = (m.yPct / 100) * H;
    const radius = 30;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = info?.color ?? "#166534";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.fillText(String(m.code), cx, cy);
  }

  const blob: Blob = await new Promise((resolve) =>
    canvas.toBlob((b) => resolve(b!), "image/png"),
  );
  return await blob.arrayBuffer();
}

// Helper function to parse cell address like "A110" into {col: "A", row: 110}
function parseCellAddress(addr: string): { col: string; row: number } {
  const match = addr.match(/^([A-Z]+)(\d+)$/);
  if (!match) throw new Error(`Invalid cell address: ${addr}`);
  return { col: match[1], row: parseInt(match[2], 10) };
}

// Helper function to split text into lines with max characters per line
function splitTextIntoLines(text: string, maxCharsPerLine: number): string[] {
  if (!text || text.trim() === "") return [];

  // Primero dividir por saltos de línea explícitos si existen
  const paragraphs = text.split(/\n+/);
  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    if (paragraph.trim() === "") continue;

    // Si el párrafo es más corto que el máximo, agregarlo directamente
    if (paragraph.length <= maxCharsPerLine) {
      lines.push(paragraph.trim());
      continue;
    }

    // Dividir por palabras
    const words = paragraph.split(/\s+/);
    let currentLine = "";

    for (const word of words) {
      // Si una palabra sola es más larga que el máximo, forzar el corte
      if (word.length > maxCharsPerLine) {
        if (currentLine) {
          lines.push(currentLine.trim());
          currentLine = "";
        }
        // Cortar la palabra larga en pedazos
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
  console.log(`📝 Text: "${text}"`);
  console.log(`📝 Chars per cell: ${charsPerCell}, Max rows: ${maxRows}`);

  // Primero dividir por saltos de línea explícitos (\n del Enter)
  const userLines = text.split(/\n/);
  const finalLines: string[] = [];

  // Procesar cada línea del usuario
  for (const userLine of userLines) {
    const trimmedLine = userLine.trim();

    // Si la línea está vacía, agregar una línea vacía
    if (!trimmedLine) {
      finalLines.push("");
      continue;
    }

    // Si la línea cabe en una celda, agregarla directamente
    if (trimmedLine.length <= charsPerCell) {
      finalLines.push(trimmedLine);
      continue;
    }

    // Si la línea es muy larga, dividirla por palabras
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

  // Escribir cada línea en una celda
  for (let i = 0; i < Math.min(finalLines.length, maxRows); i++) {
    const cellAddr = `${startCol}${startRow + i}`;
    const cell = ws.getCell(cellAddr);
    cell.value = finalLines[i];
    cell.alignment = { wrapText: false, vertical: "top", horizontal: "left" };
    cell.font = { name: "Arial", size: 10 };
    console.log(`✅ Wrote to ${cellAddr}: "${finalLines[i]}"`);
  }

  // Limpiar las celdas restantes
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

async function exportUrgenciasExcel(data: any) {
  const resp = await fetch("/MSP-008.xlsx");
  if (!resp.ok) throw new Error("No se pudo cargar la plantilla");
  const ab = await resp.arrayBuffer();

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(ab);
  const ws = wb.getWorksheet(1);

  set(ws, CELL.numero, data.numero);

  set(ws, CELL.apellPaterno, data.apellPaterno);
  set(ws, CELL.apellMaterno, data.apellMaterno);
  set(ws, CELL.nombres, data.nombres);
  set(ws, CELL.nacionalidad, data.nacionalidad);
  set(ws, CELL.cedula, data.cedula);
  set(ws, CELL.direccion, data.direccion);
  set(ws, CELL.telefono, data.telefono);

  setDate(ws, CELL.fechaAtencion, data.fechaAtencion);
  setTime(ws, CELL.horaAtencion, data.horaAtencion);
  set(ws, CELL.edad, data.edad);

  mark(ws, MARKS.sexo_F, data.sexo === "F");
  mark(ws, MARKS.sexo_M, data.sexo === "M");
  mark(ws, MARKS.ec_SOL, data.estadoCivil === "SOL");
  mark(ws, MARKS.ec_CAS, data.estadoCivil === "CAS");
  mark(ws, MARKS.ec_DIV, data.estadoCivil === "DIV");
  mark(ws, MARKS.ec_VIU, data.estadoCivil === "VIU");
  mark(ws, MARKS.ec_UL, data.estadoCivil === "U-L");
  mark(ws, MARKS.inst_SIN, data.instruccion === "SIN");
  mark(ws, MARKS.inst_BAS, data.instruccion === "BAS");
  mark(ws, MARKS.inst_BACH, data.instruccion === "BACH");
  mark(ws, MARKS.inst_SUP, data.instruccion === "SUP");

  set(ws, CELL.ocupacion, data.ocupacion);
  mark(ws, MARKS.seg_IESS, data.seguroSalud === "IESS");
  mark(ws, MARKS.seg_Otros, data.seguroSalud === "OTROS");

  set(ws, CELL.emergenciaNombre, data.emergenciaNombre);
  set(ws, CELL.emergenciaParentesco, data.emergenciaParentesco);
  set(ws, CELL.emergenciaTelefono, data.emergenciaTelefono);

  mark(ws, MARKS.lleg_Ambulatorio, data.formaLlegada === "AMBULATORIO");
  mark(ws, MARKS.lleg_SillaRuedas, data.formaLlegada === "SILLA");
  mark(ws, MARKS.lleg_Camilla, data.formaLlegada === "CAMILLA");
  set(ws, CELL.fuenteInfo, data.fuenteInfo);
  set(ws, CELL.grupoRH, data.grupoRH);

  mark(ws, MARKS.cond_Estable, data.condicionLlegada === "ESTABLE");
  mark(ws, MARKS.cond_Inestable, data.condicionLlegada === "INESTABLE");
  mark(
    ws,
    MARKS.cond_ViaAereaLibre,
    data.condicionLlegada === "VIA_AEREA_LIBRE",
  );

  // Write motivo de consulta respecting Enter key line breaks - D19 (1 row only)
  console.log("🔵 About to write motivoConsulta:", data.motivoConsulta);
  writeTextInMultipleCells(ws, "D", 19, data.motivoConsulta || "", 240, 1);

  set(ws, CELL.lugarEvento, data.lugarEvento);
  setDate(ws, CELL.fechaEvento, data.fechaEvento);
  setTime(ws, CELL.horaEvento, data.horaEvento);
  set(ws, CELL.vehiculo, data.vehiculo);
  setTime(ws, CELL.horaDenuncia, data.horaDenuncia);
  set(ws, CELL.custodiaSexual, data.custodiaSexual);

  mark(ws, MARKS.mk_Alcohol, data.intoxicacion === "ALIENTO_ETILICO");
  mark(ws, MARKS.mk_OtrasSustancias, data.intoxicacion === "OTRAS_SUSTANCIAS");

  mark(ws, MARKS.ev_Accidente, data.tipoEvento === "ACCIDENTE");
  mark(ws, MARKS.ev_Envenenamiento, data.tipoEvento === "ENVENENAMIENTO");
  mark(ws, MARKS.ev_Violencia, data.tipoEvento === "VIOLENCIA");
  mark(ws, MARKS.ev_Otro, data.tipoEvento === "OTRO");

  mark(ws, MARKS.mk_Sospecha, data.violencia === "SOSPECHA");
  mark(ws, MARKS.mk_AbusoFisico, data.violencia === "ABUSO_FISICO");
  mark(ws, MARKS.mk_AbusoPsico, data.violencia === "ABUSO_PSICOLOGICO");
  mark(ws, MARKS.mk_AbusoSexual, data.violencia === "ABUSO_SEXUAL");

  mark(ws, MARKS.mk_Picadura, data.otrosFlag === "PICADURA");
  mark(ws, MARKS.mk_Mordedura, data.otrosFlag === "MORDEDURA");

  set(ws, CELL.quemaduraGrado, data.quemaduraGrado);
  set(ws, CELL.quemaduraPorcentaje, data.quemaduraPorcentaje);

  mark(ws, MARKS.ant_Alergicos_X, data.antAlergicosFlag === "SI");
  mark(ws, MARKS.ant_Clinicos_X, data.antClinicosFlag === "SI");
  mark(ws, MARKS.ant_Trauma_X, data.antTraumaFlag === "SI");
  mark(ws, MARKS.ant_Quirurgicos_X, data.antQuirurgicosFlag === "SI");
  mark(ws, MARKS.ant_Pediatricos_X, data.antPediatricosFlag === "SI");
  mark(ws, MARKS.ant_Otros_X, data.antOtrosFlag === "SI");

  // Write antecedentes generales respecting Enter key line breaks - B33 to B36 (4 rows)
  console.log("🔵 About to write antGeneral:", data.antGeneral);
  writeTextInMultipleCells(ws, "B", 33, data.antGeneral || "", 230, 4);

  // Write enfermedad actual respecting Enter key line breaks - B40 to B49 (10 rows)
  console.log("🔵 About to write enfermedadActual:", data.enfermedadActual);
  writeTextInMultipleCells(ws, "B", 40, data.enfermedadActual || "", 230, 10);

  set(ws, CELL.ta, data.ta);
  set(ws, CELL.fc, data.fc);
  set(ws, CELL.fr, data.fr);
  set(ws, CELL.tb, data.tb);
  set(ws, CELL.tax, data.tax);
  set(ws, CELL.peso, data.peso);
  set(ws, CELL.talla, data.talla);
  set(ws, CELL.imc, data.imc);
  set(ws, CELL.glasgowOcular, data.glasgowOcular);
  set(ws, CELL.glasgowVerbal, data.glasgowVerbal);
  set(ws, CELL.glasgowMotor, data.glasgowMotor);
  set(ws, CELL.glasgowTotal, data.glasgowTotal);
  set(ws, CELL.reaccionPupilar, data.reaccionPupilar);
  set(ws, CELL.lleneCapilar, data.lleneCapilar);
  set(ws, CELL.satO2, data.satO2);

  // Write examen fisico respecting Enter key line breaks - B56 to B65 (10 rows)
  console.log("🔵 About to write examenFisico:", data.examenFisico);
  writeTextInMultipleCells(ws, "B", 56, data.examenFisico || "", 230, 10);

  // Write analisis de problemas respecting Enter key line breaks - M68 to M84 (17 rows)
  // Using 150 characters per line
  console.log("🔵 About to write analisisProblemas:", data.analisisProblemas);
  writeTextInMultipleCells(ws, "M", 68, data.analisisProblemas || "", 90, 17);

  mark(ws, MARKS.pd_Biometria, data.pd_Biometria);
  mark(ws, MARKS.pd_Uroanalisis, data.pd_Uroanalisis);
  mark(ws, MARKS.pd_Glicemia, data.pd_Glicemia);
  mark(ws, MARKS.pd_PerfilLipidico, data.pd_PerfilLipidico);
  mark(ws, MARKS.pd_FuncionRenal, data.pd_FuncionRenal);
  mark(ws, MARKS.pd_FuncionHepatica, data.pd_FuncionHepatica);
  mark(ws, MARKS.pd_ECG, data.pd_ECG);
  mark(ws, MARKS.pd_Radiografia, data.pd_Radiografia);
  mark(ws, MARKS.pd_Ecografia, data.pd_Ecografia);
  mark(ws, MARKS.pd_Tomografia, data.pd_Tomografia);
  mark(ws, MARKS.pd_Interconsulta, data.pd_Interconsulta);
  mark(ws, MARKS.pd_Otro, data.pd_Otro);

  set(ws, CELL.dxPresuntivo1, data.dxPresuntivo1);
  set(ws, CELL.ciePresuntivo1, data.ciePresuntivo1);
  set(ws, CELL.dxPresuntivo2, data.dxPresuntivo2);
  set(ws, CELL.ciePresuntivo2, data.ciePresuntivo2);
  set(ws, CELL.dxPresuntivo3, data.dxPresuntivo3);
  set(ws, CELL.ciePresuntivo3, data.ciePresuntivo3);
  set(ws, CELL.dxPresuntivo4, data.dxPresuntivo4);
  set(ws, CELL.ciePresuntivo4, data.ciePresuntivo4);
  set(ws, CELL.dxDefinitivo1, data.dxDefinitivo1);
  set(ws, CELL.cieDefinitivo1, data.cieDefinitivo1);
  set(ws, CELL.dxDefinitivo2, data.dxDefinitivo2);
  set(ws, CELL.cieDefinitivo2, data.cieDefinitivo2);
  set(ws, CELL.dxDefinitivo3, data.dxDefinitivo3);
  set(ws, CELL.cieDefinitivo3, data.cieDefinitivo3);
  set(ws, CELL.dxDefinitivo4, data.dxDefinitivo4);
  set(ws, CELL.cieDefinitivo4, data.cieDefinitivo4);

  set(ws, CELL.planT1, data.planT1);
  set(ws, CELL.planT2, data.planT2);
  set(ws, CELL.planT3, data.planT3);
  set(ws, CELL.planT4, data.planT4);
  set(ws, CELL.planT5, data.planT5);
  set(ws, CELL.planT6, data.planT6);
  set(ws, CELL.planT7, data.planT7);

  mark(ws, MARKS.sal_Domicilio, data.salida === "DOMICILIO");
  mark(ws, MARKS.sal_Referencia, data.salida === "REFERENCIA");
  mark(ws, MARKS.sal_Estable, data.salidaEst === "ESTABLE");
  mark(ws, MARKS.sal_Inestable, data.salidaEst === "INESTABLE");
  set(ws, CELL.diasIncapacidad, data.diasIncapacidad);
  setTime(ws, CELL.horaSalida, data.horaSalida);
  set(ws, CELL.medico, data.medico);

  try {
    const imgAb = await renderTopografiaConMarcas(
      "/Cuerpo.png",
      data.lesionesMarcadas,
    );
    const imgId = wb.addImage({ buffer: imgAb, extension: "png" });
    ws.addImage(imgId, "B68:E84");
  } catch (e) {
    console.warn("No se pudo generar la imagen anotada:", e);
  }

  const buf = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `HistoriaClinica_${data.cedula || "paciente"}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function UrgenciasForm() {
  const searchParams = useSearchParams();
  const params = useParams<{ cedula?: string }>();
  const { loadPatientByCedulaWithFormStats } = usePatients();
  const { user } = useAuth?.() ?? { user: null };
  const {
    isLoading,
    error: errorRegisterCompleteForm,
    registerCompleteForm,
    updateCompleteForm,
  } = useCompleteForms();

  const [cedulaInit] = useState<string>(
    () => searchParams?.get("cedula") || (params as any)?.cedula || "",
  );

  const [ids, setIds] = useState<{ patientId?: string; doctorId?: string }>({});
  const [resolviendoIds, setResolviendoIds] = useState(true);
  const resolvedOnceRef = useRef(false);
  const [isSavingData, setIsSavingData] = useState(false);

  const [data, setData] = useState<any>(() => {
    const defaultData = {
      numero: "",
      apellPaterno: "",
      apellMaterno: "",
      nombres: "",
      nacionalidad: "",
      cedula: cedulaInit || "",
      direccion: "",
      telefono: "",
      fechaAtencion: new Date().toISOString().split("T")[0],
      horaAtencion: "",
      edad: "",
      sexo: "",
      estadoCivil: "" as EstadoCivil,
      instruccion: "" as Instruccion,
      ocupacion: "",
      seguroSalud: "" as Seguro,
      emergenciaNombre: "",
      emergenciaParentesco: "",
      emergenciaTelefono: "",
      formaLlegada: "" as FormaLlegada,
      fuenteInfo: "",
      grupoRH: "",
      condicionLlegada: "" as CondLlegada,
      motivoConsulta: "",
      lugarEvento: "",
      fechaEvento: "",
      horaEvento: "",
      vehiculo: "",
      horaDenuncia: "",
      custodiaSexual: "",
      tipoEvento: "" as TipoEvento,
      intoxicacion: "" as Intoxicacion,
      violencia: "" as Violencia,
      otrosFlag: "" as OtrosFlag,
      quemaduraGrado: "",
      quemaduraPorcentaje: "",
      antAlergicosFlag: "" as "SI" | "NO" | "",
      antClinicosFlag: "" as "SI" | "NO" | "",
      antTraumaFlag: "" as "SI" | "NO" | "",
      antQuirurgicosFlag: "" as "SI" | "NO" | "",
      antPediatricosFlag: "" as "SI" | "NO" | "",
      antOtrosFlag: "" as "SI" | "NO" | "",
      antGeneral: "",
      enfermedadActual: "",
      ta: "",
      fc: "",
      fr: "",
      tb: "",
      tax: "",
      peso: "",
      talla: "",
      imc: "",
      glasgowOcular: "",
      glasgowVerbal: "",
      glasgowMotor: "",
      glasgowTotal: "",
      reaccionPupilar: "",
      lleneCapilar: "",
      satO2: "",
      examenFisico: "",
      analisisProblemas: "",
      pd_Biometria: false,
      pd_Uroanalisis: false,
      pd_Glicemia: false,
      pd_PerfilLipidico: false,
      pd_FuncionRenal: false,
      pd_FuncionHepatica: false,
      pd_ECG: false,
      pd_Radiografia: false,
      pd_Ecografia: false,
      pd_Tomografia: false,
      pd_Interconsulta: false,
      pd_Otro: false,
      dxPresuntivo1: "",
      ciePresuntivo1: "",
      dxPresuntivo2: "",
      ciePresuntivo2: "",
      dxPresuntivo3: "",
      ciePresuntivo3: "",
      dxPresuntivo4: "",
      ciePresuntivo4: "",
      dxDefinitivo1: "",
      cieDefinitivo1: "",
      dxDefinitivo2: "",
      cieDefinitivo2: "",
      dxDefinitivo3: "",
      cieDefinitivo3: "",
      dxDefinitivo4: "",
      cieDefinitivo4: "",
      planT1: "",
      planT2: "",
      planT3: "",
      planT4: "",
      planT5: "",
      planT6: "",
      planT7: "",
      salida: "",
      salidaEst: "",
      diasIncapacidad: "",
      horaSalida: "",
      medico: "Martha Lorena Núñez Balladares",
      lesionCodeSel: 1 as LesionCode,
      lesionesMarcadas: [] as {
        id: string;
        code: LesionCode;
        xPct: number;
        yPct: number;
      }[],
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
    if (resolvedOnceRef.current) return;
    resolvedOnceRef.current = true;
    const loadPatientData = async () => {
      try {
        const action = sessionStorage.getItem("action");
        const patientDataStr = sessionStorage.getItem("patientData");
        const storedIdForm = sessionStorage.getItem("idForm");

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

            setData((prev: any) => ({
              ...prev,
              ...parsedFormData,
            }));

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

            setData((prev: any) => ({
              ...prev,
              ...(data || {}),
              numero: prev.numero || "1",
              nombres: prev.nombres || (patientData.nombres ?? ""),
              apellPaterno:
                prev.apellPaterno ||
                ((patientData.apellidos ?? "").trim().split(/\s+/)[0] ?? ""),
              apellMaterno:
                prev.apellMaterno ||
                (() => {
                  const parts = (patientData.apellidos ?? "")
                    .trim()
                    .split(/\s+/);
                  return parts.length > 1 ? parts.slice(1).join(" ") : "";
                })(),
              cedula: prev.cedula || (patientData.cedula ?? ""),
              direccion: prev.direccion || (patientData.direccion ?? ""),
              telefono: prev.telefono || (patientData.telefono ?? ""),
              sexo:
                prev.sexo ||
                (patientData.genero === "Masculino"
                  ? "M"
                  : patientData.genero === "Femenino"
                    ? "F"
                    : ""),
              edad:
                prev.edad ||
                (() => {
                  const iso = patientData.fechaNacimiento;
                  if (!iso) return "";
                  const d = new Date(iso);
                  if (Number.isNaN(d.getTime())) return "";
                  const hoy = new Date();
                  let e = hoy.getFullYear() - d.getFullYear();
                  const m = hoy.getMonth() - d.getMonth();
                  if (m < 0 || (m === 0 && hoy.getDate() < d.getDate())) e--;
                  return String(Math.max(0, e));
                })(),
            }));

            setResolviendoIds(false);
            return;
          } catch (error) {
            console.error("Error al parsear datos de sessionStorage:", error);
          }
        }

        // SOLO SI NO HAY DATOS EN SESSIONSTORAGE, LLAMAR A LA API
        let patientId: string | undefined;
        const cedulaToUse = data.cedula || cedulaInit;

        if (cedulaToUse) {
          const paciente = await loadPatientByCedulaWithFormStats(
            cedulaToUse,
            "MSP-008",
            doctorId ?? "",
          );

          patientId =
            paciente?.id ?? paciente?.data?.id ?? paciente?.patient?.id;

          if (paciente) {
            setData((prev: any) => ({
              ...prev,
              ...(data || {}),
              numero:
                prev.numero ||
                (paciente.siguienteNumeroFormulario?.toString() ?? ""),
              nombres: prev.nombres || (paciente?.nombres ?? ""),
              apellPaterno:
                prev.apellPaterno ||
                ((paciente?.apellidos ?? "").trim().split(/\s+/)[0] ?? ""),
              apellMaterno:
                prev.apellMaterno ||
                (() => {
                  const parts = (paciente?.apellidos ?? "").trim().split(/\s+/);
                  return parts.length > 1 ? parts.slice(1).join(" ") : "";
                })(),
              cedula: prev.cedula || (paciente?.cedula ?? ""),
              direccion: prev.direccion || (paciente?.direccion ?? ""),
              telefono: prev.telefono || (paciente?.telefono ?? ""),
              sexo:
                prev.sexo ||
                ((paciente?.genero ?? "").toLowerCase().startsWith("m")
                  ? "M"
                  : (paciente?.genero ?? "").toLowerCase().startsWith("f")
                    ? "F"
                    : ""),
              edad:
                prev.edad ||
                (() => {
                  const iso = paciente?.fechaNacimiento;
                  if (!iso) return "";
                  const d = new Date(iso);
                  if (Number.isNaN(d.getTime())) return "";
                  const hoy = new Date();
                  let e = hoy.getFullYear() - d.getFullYear();
                  const m = hoy.getMonth() - d.getMonth();
                  if (m < 0 || (m === 0 && hoy.getDate() < d.getDate())) e--;
                  return String(Math.max(0, e));
                })(),
            }));
          }
        }

        setIds({ patientId, doctorId });
      } catch (error) {
        console.error("❌ Error cargando datos del paciente:", error);
        setIds({});
      } finally {
        setResolviendoIds(false);
      }
    };
    loadPatientData();
  }, []);

  const imgRef = useRef<HTMLImageElement | null>(null);

  function handleDiagramClickExact(e: React.MouseEvent) {
    const img = imgRef.current;
    if (!img) return;
    const rect = img.getBoundingClientRect();
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    ) {
      return;
    }
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    setData((p: any) => ({
      ...p,
      lesionesMarcadas: [
        ...p.lesionesMarcadas,
        { id: crypto.randomUUID(), code: p.lesionCodeSel, xPct, yPct },
      ],
    }));
  }

  function removePin(id: string) {
    setData((p: any) => ({
      ...p,
      lesionesMarcadas: p.lesionesMarcadas.filter((m: any) => m.id !== id),
    }));
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    setIsSavingData(true);
    e.preventDefault();

    if (resolviendoIds) {
      toast.error("Resolviendo identificadores de paciente y médico…");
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
      data: JSON.stringify(data),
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
        data: JSON.stringify(data),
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
      await exportUrgenciasExcel(data);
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
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="hidden sm:flex w-12 h-12 bg-gradient-to-br from-green-700 to-green-500 rounded-full items-center justify-center shadow-md">
                <FileText className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl md:text-2xl font-bold bg-gradient-to-r from-green-700 to-green-500 bg-clip-text text-transparent">
                  HISTORIA CLÍNICA MEDICINA GENERAL
                </h1>
                <p className="text-xs sm:text-sm text-gray-600 font-medium">
                  EMPRESA PÚBLICA - EMPRESA MUNICIPAL MERCADO MAYORISTA AMBATO
                  (EP-EMA)
                </p>
                <p className="text-[10px] sm:text-xs text-gray-500">
                  MSP - Urgencias (MSP-008)
                </p>
              </div>
            </div>

            <div className="w-full md:w-auto md:text-right">
              <Label className="text-gray-700 font-medium">FORMULARIO N°</Label>
              <Input
                value={data.numero}
                onChange={(e) =>
                  setData((p: any) => ({ ...p, numero: e.target.value }))
                }
                className="mt-1 w-full sm:w-40 md:w-28 border-gray-300 focus:border-green-500 text-center"
              />
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white/95 backdrop-blur-sm shadow-md border border-gray-200 rounded-lg">
            <div className="px-4 py-3 bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200 rounded-t-lg">
              <p className="text-green-800 font-semibold">
                1. DATOS DE FILIACIÓN
              </p>
            </div>
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div className="space-y-1">
                  <Label>Apellido paterno</Label>
                  <Input
                    value={data.apellPaterno}
                    onChange={(e) =>
                      setData((p: any) => ({
                        ...p,
                        apellPaterno: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label>Apellido materno</Label>
                  <Input
                    value={data.apellMaterno}
                    onChange={(e) =>
                      setData((p: any) => ({
                        ...p,
                        apellMaterno: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <Label>Nombres</Label>
                  <Input
                    value={data.nombres}
                    onChange={(e) =>
                      setData((p: any) => ({ ...p, nombres: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label>Nacionalidad</Label>
                  <Input
                    value={data.nacionalidad}
                    onChange={(e) =>
                      setData((p: any) => ({
                        ...p,
                        nacionalidad: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div className="space-y-1 md:col-span-4">
                  <Label>Dirección de residencia habitual</Label>
                  <Input
                    value={data.direccion}
                    onChange={(e) =>
                      setData((p: any) => ({ ...p, direccion: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label>N° Cédula</Label>
                  <Input
                    value={data.cedula}
                    onChange={(e) =>
                      setData((p: any) => ({ ...p, cedula: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                <div className="space-y-1">
                  <Label>Teléfono</Label>
                  <Input
                    value={data.telefono}
                    onChange={(e) =>
                      setData((p: any) => ({ ...p, telefono: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                <div className="space-y-1">
                  <Label>Fecha de atención</Label>
                  <Input
                    type="date"
                    value={data.fechaAtencion}
                    onChange={(e) =>
                      setData((p: any) => ({
                        ...p,
                        fechaAtencion: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label>Hora</Label>
                  <Input
                    type="time"
                    value={data.horaAtencion}
                    onChange={(e) =>
                      setData((p: any) => ({
                        ...p,
                        horaAtencion: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label>Edad</Label>
                  <Input
                    value={data.edad}
                    onChange={(e) =>
                      setData((p: any) => ({ ...p, edad: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label>Sexo</Label>
                  <Select
                    value={data.sexo}
                    onValueChange={(v) =>
                      setData((p: any) => ({ ...p, sexo: v }))
                    }
                  >
                    <SelectTrigger className="border-gray-300 focus:border-green-500">
                      <SelectValue placeholder="Seleccione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="M">Masculino</SelectItem>
                      <SelectItem value="F">Femenino</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1 md:col-span-2">
                  <Label>Estado civil</Label>
                  <Select
                    value={data.estadoCivil}
                    onValueChange={(v) =>
                      setData((p: any) => ({ ...p, estadoCivil: v }))
                    }
                  >
                    <SelectTrigger className="border-gray-300 focus:border-green-500">
                      <SelectValue placeholder="SOL/CAS/DIV/VIU/U-L" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SOL">Soltero(a)</SelectItem>
                      <SelectItem value="CAS">Casado(a)</SelectItem>
                      <SelectItem value="DIV">Divorciado(a)</SelectItem>
                      <SelectItem value="VIU">Viudo(a)</SelectItem>
                      <SelectItem value="U-L">Unión Libre</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Instrucción</Label>
                  <Select
                    value={data.instruccion}
                    onValueChange={(v) =>
                      setData((p: any) => ({ ...p, instruccion: v }))
                    }
                  >
                    <SelectTrigger className="border-gray-300 focus:border-green-500">
                      <SelectValue placeholder="SIN/BAS/BACH/SUP" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SIN">Sin</SelectItem>
                      <SelectItem value="BAS">Básica</SelectItem>
                      <SelectItem value="BACH">Bachiller</SelectItem>
                      <SelectItem value="SUP">Superior</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Ocupación</Label>
                  <Input
                    value={data.ocupacion}
                    onChange={(e) =>
                      setData((p: any) => ({ ...p, ocupacion: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label>Seguro de salud</Label>
                  <Select
                    value={data.seguroSalud}
                    onValueChange={(v) =>
                      setData((p: any) => ({ ...p, seguroSalud: v }))
                    }
                  >
                    <SelectTrigger className="border-gray-300 focus:border-green-500">
                      <SelectValue placeholder="IESS u Otros" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="IESS">IESS</SelectItem>
                      <SelectItem value="OTROS">Otros</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                <div className="space-y-1 md:col-span-4">
                  <Label>En caso de emergencia notificar a</Label>
                  <Input
                    value={data.emergenciaNombre}
                    onChange={(e) =>
                      setData((p: any) => ({
                        ...p,
                        emergenciaNombre: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label>Parentesco</Label>
                  <Input
                    value={data.emergenciaParentesco}
                    onChange={(e) =>
                      setData((p: any) => ({
                        ...p,
                        emergenciaParentesco: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label>Teléfono</Label>
                  <Input
                    value={data.emergenciaTelefono}
                    onChange={(e) =>
                      setData((p: any) => ({
                        ...p,
                        emergenciaTelefono: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                <div className="space-y-1 md:col-span-3">
                  <Label>Forma de llegada</Label>
                  <Select
                    value={data.formaLlegada}
                    onValueChange={(v) =>
                      setData((p: any) => ({ ...p, formaLlegada: v }))
                    }
                  >
                    <SelectTrigger className="border-gray-300 focus:border-green-500">
                      <SelectValue placeholder="Ambulatorio / Silla / Camilla" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="AMBULATORIO">Ambulatorio</SelectItem>
                      <SelectItem value="SILLA">Silla de ruedas</SelectItem>
                      <SelectItem value="CAMILLA">Camilla</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1 md:col-span-2">
                  <Label>Fuente de información</Label>
                  <Input
                    value={data.fuenteInfo}
                    onChange={(e) =>
                      setData((p: any) => ({
                        ...p,
                        fuenteInfo: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label>Grupo RH</Label>
                  <Select
                    value={data.grupoRH}
                    onValueChange={(value) =>
                      setData((p: any) => ({ ...p, grupoRH: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A+">A+</SelectItem>
                      <SelectItem value="A-">A−</SelectItem>
                      <SelectItem value="B+">B+</SelectItem>
                      <SelectItem value="B-">B−</SelectItem>
                      <SelectItem value="AB+">AB+</SelectItem>
                      <SelectItem value="AB-">AB−</SelectItem>
                      <SelectItem value="O+">O+</SelectItem>
                      <SelectItem value="O-">O−</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-sm shadow-md border border-gray-200 rounded-lg">
            <div className="px-4 py-3 bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200 rounded-t-lg">
              <p className="text-green-800 font-semibold">
                2. INICIO DE ATENCIÓN
              </p>
            </div>
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1 md:col-span-2">
                  <Label>Condición de llegada</Label>
                  <Select
                    value={data.condicionLlegada}
                    onValueChange={(v) =>
                      setData((p: any) => ({ ...p, condicionLlegada: v }))
                    }
                  >
                    <SelectTrigger className="border-gray-300 focus:border-green-500">
                      <SelectValue placeholder="Estable / Inestable / Vía aérea libre" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ESTABLE">Estable</SelectItem>
                      <SelectItem value="INESTABLE">Inestable</SelectItem>
                      <SelectItem value="VIA_AEREA_LIBRE">
                        Vía aérea libre
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1">
                <Label>Motivo de consulta</Label>
                <Textarea
                  value={data.motivoConsulta}
                  onChange={(e) =>
                    setData((p: any) => ({
                      ...p,
                      motivoConsulta: e.target.value,
                    }))
                  }
                  className="min-h-24"
                />
              </div>
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-sm shadow-md border border-gray-200 rounded-lg">
            <div className="px-4 py-3 bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200 rounded-t-lg">
              <p className="text-green-800 font-semibold">
                3. ACCIDENTE, VIOLENCIA, INTOXICACIÓN
              </p>
            </div>
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                <div className="space-y-1 md:col-span-3">
                  <Label>Lugar del evento</Label>
                  <Input
                    value={data.lugarEvento}
                    onChange={(e) =>
                      setData((p: any) => ({
                        ...p,
                        lugarEvento: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label>Fecha</Label>
                  <Input
                    type="date"
                    value={data.fechaEvento}
                    onChange={(e) =>
                      setData((p: any) => ({
                        ...p,
                        fechaEvento: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label>Hora</Label>
                  <Input
                    type="time"
                    value={data.horaEvento}
                    onChange={(e) =>
                      setData((p: any) => ({
                        ...p,
                        horaEvento: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1 md:col-span-1">
                  <Label>Vehículo</Label>
                  <Input
                    value={data.vehiculo}
                    onChange={(e) =>
                      setData((p: any) => ({ ...p, vehiculo: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                <div className="space-y-1">
                  <Label>Hora denuncia</Label>
                  <Input
                    type="time"
                    value={data.horaDenuncia}
                    onChange={(e) =>
                      setData((p: any) => ({
                        ...p,
                        horaDenuncia: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <Label>Custodia sexual</Label>
                  <Input
                    value={data.custodiaSexual}
                    onChange={(e) =>
                      setData((p: any) => ({
                        ...p,
                        custodiaSexual: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="space-y-1 md:col-span-3">
                  <Label>Tipo de evento</Label>
                  <Select
                    value={data.tipoEvento}
                    onValueChange={(v) =>
                      setData((p) => ({ ...p, tipoEvento: v }))
                    }
                  >
                    <SelectTrigger className="border-gray-300 focus:border-green-500">
                      <SelectValue placeholder="Seleccione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ACCIDENTE">Accidente</SelectItem>
                      <SelectItem value="ENVENENAMIENTO">
                        Envenenamiento
                      </SelectItem>
                      <SelectItem value="VIOLENCIA">Violencia</SelectItem>
                      <SelectItem value="OTRO">Otro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1 md:col-span-3">
                  <Label>Intoxicación</Label>
                  <Select
                    value={data.intoxicacion}
                    onValueChange={(v) =>
                      setData((p) => ({
                        ...p,
                        intoxicacion: v as Intoxicacion,
                      }))
                    }
                  >
                    <SelectTrigger className="border-gray-300 focus:border-green-500">
                      <SelectValue placeholder="Seleccione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALIENTO_ETILICO">
                        Aliento etílico
                      </SelectItem>
                      <SelectItem value="OTRAS_SUSTANCIAS">
                        Otras sustancias
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1 md:col-span-2">
                  <Label>Violencia</Label>
                  <Select
                    value={data.violencia}
                    onValueChange={(v) =>
                      setData((p) => ({ ...p, violencia: v as Violencia }))
                    }
                  >
                    <SelectTrigger className="border-gray-300 focus:border-green-500">
                      <SelectValue placeholder="Seleccione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SOSPECHA">Sospecha</SelectItem>
                      <SelectItem value="ABUSO_FISICO">Abuso físico</SelectItem>
                      <SelectItem value="ABUSO_PSICOLOGICO">
                        Abuso psicológico
                      </SelectItem>
                      <SelectItem value="ABUSO_SEXUAL">Abuso sexual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1 md:col-span-2">
                  <Label>Otros</Label>
                  <Select
                    value={data.otrosFlag}
                    onValueChange={(v) =>
                      setData((p) => ({ ...p, otrosFlag: v as OtrosFlag }))
                    }
                  >
                    <SelectTrigger className="border-gray-300 focus:border-green-500">
                      <SelectValue placeholder="Seleccione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PICADURA">Picadura</SelectItem>
                      <SelectItem value="MORDEDURA">Mordedura</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div className="space-y-1">
                  <Label>Grado</Label>
                  <Input
                    value={data.quemaduraGrado}
                    onChange={(e) =>
                      setData((p) => ({ ...p, quemaduraGrado: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label>% Superficie</Label>
                  <Input
                    value={data.quemaduraPorcentaje}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        quemaduraPorcentaje: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-sm shadow-md border border-gray-200 rounded-lg">
            <div className="px-4 py-3 bg-gradient-to-r from-green-100 to-blue-100 border-b">
              <p className="text-green-800 font-semibold">
                4. ANTECEDENTES Y FAMILIARES RELEVANTES
              </p>
            </div>

            <div className="p-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
                {[
                  ["antAlergicosFlag", "1. Alérgicos"],
                  ["antClinicosFlag", "2. Clínicos"],
                  ["antTraumaFlag", "3. Traumatológicos"],
                  ["antQuirurgicosFlag", "4. Quirúrgicos"],
                  ["antPediatricosFlag", "5. Pediátricos"],
                  ["antOtrosFlag", "6. Otros"],
                ].map(([key, label]) => (
                  <div key={key} className="space-y-1">
                    <Label>{label}</Label>
                    <Select
                      value={(data as any)[key]}
                      onValueChange={(v) =>
                        setData((p: any) => ({ ...p, [key]: v }))
                      }
                    >
                      <SelectTrigger className="border-gray-300 focus:border-green-500">
                        <SelectValue placeholder="Seleccione" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="SI">Sí</SelectItem>
                        <SelectItem value="NO">No</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>

              <div className="space-y-1">
                <Label>Detalle general de antecedentes (texto único)</Label>
                <Textarea
                  value={data.antGeneral}
                  onChange={(e) =>
                    setData((p: any) => ({ ...p, antGeneral: e.target.value }))
                  }
                  className="min-h-24"
                />
              </div>
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-sm shadow-md border border-gray-200 rounded-lg">
            <div className="px-4 py-3 bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200 rounded-t-lg">
              <p className="text-green-800 font-semibold">
                5. ENFERMEDAD ACTUAL Y REVISIÓN DE APARATOS Y SISTEMAS
              </p>
            </div>
            <div className="p-4">
              <Textarea
                value={data.enfermedadActual}
                onChange={(e) =>
                  setData((p: any) => ({
                    ...p,
                    enfermedadActual: e.target.value,
                  }))
                }
                className="min-h-40"
              />
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-sm shadow-md border border-gray-200 rounded-lg">
            <div className="px-4 py-3 bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200 rounded-t-lg">
              <p className="text-green-800 font-semibold">6. SIGNOS VITALES</p>
            </div>
            <div className="p-4 space-y-6">
              {/* Primera fila de signos vitales */}
              <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                {/* Tensión Arterial */}
                <div>
                  <Label className="text-sm font-medium">
                    Tensión Arterial
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Normal: 90-129 / 60-79
                    </span>
                  </Label>
                  <Input
                    placeholder="120/80"
                    value={data.ta}
                    onChange={(e) =>
                      setData((p: any) => ({ ...p, ta: e.target.value }))
                    }
                    className={
                      analizarTensionArterial(data.ta)?.nivel === "crítico" ||
                      analizarTensionArterial(data.ta)?.nivel === "alto"
                        ? "border-red-400 focus:border-red-500"
                        : analizarTensionArterial(data.ta)?.nivel === "elevado"
                          ? "border-yellow-400 focus:border-yellow-500"
                          : ""
                    }
                  />
                </div>

                {/* Frecuencia Cardíaca */}
                <div>
                  <Label className="text-sm font-medium">
                    F. Cardíaca (lpm)
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Adulto: 60-100
                    </span>
                  </Label>
                  <Input
                    placeholder="75"
                    value={data.fc}
                    onChange={(e) =>
                      setData((p: any) => ({ ...p, fc: e.target.value }))
                    }
                    className={
                      analizarFrecuenciaCardiaca(data.fc, data.edad)?.nivel ===
                        "alto" ||
                      analizarFrecuenciaCardiaca(data.fc, data.edad)?.nivel ===
                        "bajo" ||
                      analizarFrecuenciaCardiaca(data.fc, data.edad)?.nivel ===
                        "crítico"
                        ? "border-red-400 focus:border-red-500"
                        : ""
                    }
                  />
                </div>

                {/* Frecuencia Respiratoria */}
                <div>
                  <Label className="text-sm font-medium">
                    F. Respiratoria (rpm)
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Adulto: 12-20
                    </span>
                  </Label>
                  <Input
                    placeholder="16"
                    value={data.fr}
                    onChange={(e) =>
                      setData((p: any) => ({ ...p, fr: e.target.value }))
                    }
                    className={
                      analizarFrecuenciaRespiratoria(data.fr, data.edad)
                        ?.nivel === "alto" ||
                      analizarFrecuenciaRespiratoria(data.fr, data.edad)
                        ?.nivel === "bajo" ||
                      analizarFrecuenciaRespiratoria(data.fr, data.edad)
                        ?.nivel === "crítico"
                        ? "border-red-400 focus:border-red-500"
                        : ""
                    }
                  />
                </div>

                {/* Temperatura Bucal */}
                <div>
                  <Label className="text-sm font-medium">
                    Temp. Bucal (°C)
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Normal: 36.5-37.5
                    </span>
                  </Label>
                  <Input
                    placeholder="36.8"
                    value={data.tb}
                    onChange={(e) =>
                      setData((p: any) => ({ ...p, tb: e.target.value }))
                    }
                    className={
                      analizarTemperatura(data.tb, "bucal")?.nivel === "alto" ||
                      analizarTemperatura(data.tb, "bucal")?.nivel === "crítico"
                        ? "border-red-400 focus:border-red-500"
                        : analizarTemperatura(data.tb, "bucal")?.nivel ===
                            "elevado"
                          ? "border-yellow-400 focus:border-yellow-500"
                          : ""
                    }
                  />
                </div>

                {/* Temperatura Axilar */}
                <div>
                  <Label className="text-sm font-medium">
                    Temp. Axilar (°C)
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Normal: 36.0-37.0
                    </span>
                  </Label>
                  <Input
                    placeholder="36.5"
                    value={data.tax}
                    onChange={(e) =>
                      setData((p: any) => ({ ...p, tax: e.target.value }))
                    }
                    className={
                      analizarTemperatura(data.tax, "axilar")?.nivel ===
                        "alto" ||
                      analizarTemperatura(data.tax, "axilar")?.nivel ===
                        "crítico"
                        ? "border-red-400 focus:border-red-500"
                        : analizarTemperatura(data.tax, "axilar")?.nivel ===
                            "elevado"
                          ? "border-yellow-400 focus:border-yellow-500"
                          : ""
                    }
                  />
                </div>

                {/* Peso */}
                <div>
                  <Label className="text-sm font-medium">
                    Peso (kg)
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Para calcular IMC
                    </span>
                  </Label>
                  <Input
                    placeholder="70"
                    value={data.peso}
                    onChange={(e) => {
                      const newPeso = e.target.value;
                      setData((p: any) => {
                        const imc = calcularYAnalizarIMC(newPeso, p.talla);
                        return {
                          ...p,
                          peso: newPeso,
                          imc: imc?.valor || p.imc,
                        };
                      });
                    }}
                  />
                </div>

                {/* Talla */}
                <div>
                  <Label className="text-sm font-medium">
                    Talla (cm)
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Para calcular IMC
                    </span>
                  </Label>
                  <Input
                    placeholder="170"
                    value={data.talla}
                    onChange={(e) => {
                      const newTalla = e.target.value;
                      setData((p: any) => {
                        const imc = calcularYAnalizarIMC(p.peso, newTalla);
                        return {
                          ...p,
                          talla: newTalla,
                          imc: imc?.valor || p.imc,
                        };
                      });
                    }}
                  />
                </div>

                {/* IMC */}
                <div>
                  <Label className="text-sm font-medium">
                    IMC (kg/m²)
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Normal: 18.5-24.9
                    </span>
                  </Label>
                  <Input
                    placeholder="Automático"
                    value={data.imc}
                    readOnly
                    className={
                      calcularYAnalizarIMC(data.peso, data.talla)?.nivel ===
                      "anormal"
                        ? "bg-gray-100 border-orange-400"
                        : "bg-gray-100"
                    }
                  />
                </div>
              </div>

              {/* HALLAZGOS CLÍNICOS - VERSIÓN PROFESIONAL */}
              {(() => {
                const hallazgos = [];

                // Analizar cada signo vital
                const taAnalisis = analizarTensionArterial(data.ta);
                if (taAnalisis && taAnalisis.nivel !== "normal") {
                  let termino = "";
                  if (taAnalisis.nivel === "crítico")
                    termino = "Crisis hipertensiva";
                  else if (taAnalisis.nivel === "alto")
                    termino = "Hipertensión arterial";
                  else if (taAnalisis.nivel === "elevado")
                    termino = "Presión arterial elevada";
                  else if (taAnalisis.nivel === "bajo")
                    termino = "Hipotensión arterial";
                  hallazgos.push({
                    termino,
                    valor: `TA: ${data.ta} mmHg`,
                    critico: taAnalisis.nivel === "crítico",
                  });
                }

                const fcAnalisis = analizarFrecuenciaCardiaca(
                  data.fc,
                  data.edad,
                );
                if (fcAnalisis && fcAnalisis.nivel !== "normal") {
                  let termino = "";
                  if (fcAnalisis.nivel === "crítico" && parseInt(data.fc) > 100)
                    termino = "Taquicardia severa";
                  else if (fcAnalisis.nivel === "alto") termino = "Taquicardia";
                  else if (
                    fcAnalisis.nivel === "crítico" &&
                    parseInt(data.fc) < 60
                  )
                    termino = "Bradicardia severa";
                  else if (fcAnalisis.nivel === "bajo") termino = "Bradicardia";
                  else termino = "FC alterada";
                  hallazgos.push({
                    termino,
                    valor: `FC: ${data.fc} lpm`,
                    critico: fcAnalisis.nivel === "crítico",
                  });
                }

                const frAnalisis = analizarFrecuenciaRespiratoria(
                  data.fr,
                  data.edad,
                );
                if (frAnalisis && frAnalisis.nivel !== "normal") {
                  let termino = "";
                  if (frAnalisis.nivel === "crítico" && parseInt(data.fr) > 20)
                    termino = "Taquipnea severa";
                  else if (frAnalisis.nivel === "alto") termino = "Taquipnea";
                  else if (
                    frAnalisis.nivel === "crítico" &&
                    parseInt(data.fr) < 12
                  )
                    termino = "Bradipnea severa";
                  else if (frAnalisis.nivel === "bajo") termino = "Bradipnea";
                  hallazgos.push({
                    termino,
                    valor: `FR: ${data.fr} rpm`,
                    critico: frAnalisis.nivel === "crítico",
                  });
                }

                const tbAnalisis = analizarTemperatura(data.tb, "bucal");
                if (tbAnalisis && tbAnalisis.nivel !== "normal") {
                  let termino = "";
                  if (
                    tbAnalisis.nivel === "crítico" &&
                    parseFloat(data.tb) >= 39
                  )
                    termino = "Fiebre alta";
                  else if (tbAnalisis.nivel === "alto") termino = "Fiebre";
                  else if (tbAnalisis.nivel === "elevado")
                    termino = "Febrícula";
                  else if (
                    tbAnalisis.nivel === "crítico" &&
                    parseFloat(data.tb) < 35
                  )
                    termino = "Hipotermia";
                  else if (tbAnalisis.nivel === "bajo")
                    termino = "Temperatura baja";
                  hallazgos.push({
                    termino,
                    valor: `T°: ${data.tb} °C`,
                    critico: tbAnalisis.nivel === "crítico",
                  });
                }

                const taxAnalisis = analizarTemperatura(data.tax, "axilar");
                if (
                  taxAnalisis &&
                  taxAnalisis.nivel !== "normal" &&
                  !tbAnalisis
                ) {
                  let termino = "";
                  if (
                    taxAnalisis.nivel === "crítico" &&
                    parseFloat(data.tax) >= 39
                  )
                    termino = "Fiebre alta";
                  else if (taxAnalisis.nivel === "alto") termino = "Fiebre";
                  else if (taxAnalisis.nivel === "elevado")
                    termino = "Febrícula";
                  else if (
                    taxAnalisis.nivel === "crítico" &&
                    parseFloat(data.tax) < 35
                  )
                    termino = "Hipotermia";
                  else if (taxAnalisis.nivel === "bajo")
                    termino = "Temperatura baja";
                  hallazgos.push({
                    termino,
                    valor: `T°: ${data.tax} °C`,
                    critico: taxAnalisis.nivel === "crítico",
                  });
                }

                const imcAnalisis = calcularYAnalizarIMC(data.peso, data.talla);
                if (imcAnalisis && imcAnalisis.nivel !== "normal") {
                  let termino = "";
                  const imc = parseFloat(imcAnalisis.valor);
                  if (imc < 16) termino = "Delgadez severa";
                  else if (imc < 18.5) termino = "Bajo peso";
                  else if (imc < 27) termino = "Sobrepeso leve";
                  else if (imc < 30) termino = "Sobrepeso";
                  else if (imc < 35) termino = "Obesidad grado I";
                  else if (imc < 40) termino = "Obesidad grado II";
                  else termino = "Obesidad grado III";
                  hallazgos.push({
                    termino,
                    valor: `IMC: ${imcAnalisis.valor} kg/m²`,
                    critico: false,
                  });
                }

                if (hallazgos.length === 0) return null;

                return (
                  <div className="mt-4 border border-gray-300 rounded bg-white">
                    {/* Header */}
                    <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-300">
                      <h4 className="font-semibold text-gray-700 text-sm uppercase tracking-wide">
                        Hallazgos clínicos en signos vitales
                      </h4>
                    </div>

                    {/* Lista de hallazgos */}
                    <div className="px-4 py-3">
                      <ul className="space-y-1.5">
                        {hallazgos.map((hallazgo, idx) => (
                          <li key={idx} className="flex items-start text-sm">
                            <span className="text-gray-500 mr-2 mt-0.5">•</span>
                            <div className="flex-1">
                              <span className="text-gray-800 font-medium">
                                {hallazgo.termino}
                              </span>
                              <span className="text-gray-600 ml-2">
                                ({hallazgo.valor})
                              </span>
                              {hallazgo.critico && (
                                <span className="ml-2 text-xs font-semibold text-red-600 uppercase">
                                  [Crítico]
                                </span>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })()}

              {/* Segunda fila - Glasgow y otros */}
              {/* Segunda fila - Glasgow y otros */}
              {/* Segunda fila - Glasgow y otros */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-4">
                  <h3 className="text-lg font-semibold text-gray-800">
                    Escala de Glasgow
                  </h3>
                </div>

                {/* Ocular */}
                <div>
                  <Label className="text-sm font-medium">
                    Ocular
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Rango: 1-4
                    </span>
                  </Label>
                  <Input
                    type="number"
                    min="1"
                    max="4"
                    value={data.glasgowOcular}
                    onChange={(e) => {
                      const valor = e.target.value;
                      // Solo permitir números del 1 al 4 o vacío
                      if (
                        valor === "" ||
                        (parseInt(valor) >= 1 && parseInt(valor) <= 4)
                      ) {
                        setData((p: any) => {
                          const ocular = valor ? parseInt(valor) : 0;
                          const verbal = p.glasgowVerbal
                            ? parseInt(p.glasgowVerbal)
                            : 0;
                          const motor = p.glasgowMotor
                            ? parseInt(p.glasgowMotor)
                            : 0;
                          const total = ocular + verbal + motor;
                          return {
                            ...p,
                            glasgowOcular: valor,
                            glasgowTotal: total > 0 ? total.toString() : "",
                          };
                        });
                      }
                    }}
                    className={
                      data.glasgowOcular &&
                      (parseInt(data.glasgowOcular) < 1 ||
                        parseInt(data.glasgowOcular) > 4)
                        ? "border-red-400"
                        : ""
                    }
                  />
                </div>

                {/* Verbal */}
                <div>
                  <Label className="text-sm font-medium">
                    Verbal
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Rango: 1-5
                    </span>
                  </Label>
                  <Input
                    type="number"
                    min="1"
                    max="5"
                    value={data.glasgowVerbal}
                    onChange={(e) => {
                      const valor = e.target.value;
                      // Solo permitir números del 1 al 5 o vacío
                      if (
                        valor === "" ||
                        (parseInt(valor) >= 1 && parseInt(valor) <= 5)
                      ) {
                        setData((p: any) => {
                          const ocular = p.glasgowOcular
                            ? parseInt(p.glasgowOcular)
                            : 0;
                          const verbal = valor ? parseInt(valor) : 0;
                          const motor = p.glasgowMotor
                            ? parseInt(p.glasgowMotor)
                            : 0;
                          const total = ocular + verbal + motor;
                          return {
                            ...p,
                            glasgowVerbal: valor,
                            glasgowTotal: total > 0 ? total.toString() : "",
                          };
                        });
                      }
                    }}
                    className={
                      data.glasgowVerbal &&
                      (parseInt(data.glasgowVerbal) < 1 ||
                        parseInt(data.glasgowVerbal) > 5)
                        ? "border-red-400"
                        : ""
                    }
                  />
                </div>

                {/* Motor */}
                <div>
                  <Label className="text-sm font-medium">
                    Motor
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Rango: 1-6
                    </span>
                  </Label>
                  <Input
                    type="number"
                    min="1"
                    max="6"
                    value={data.glasgowMotor}
                    onChange={(e) => {
                      const valor = e.target.value;
                      // Solo permitir números del 1 al 6 o vacío
                      if (
                        valor === "" ||
                        (parseInt(valor) >= 1 && parseInt(valor) <= 6)
                      ) {
                        setData((p: any) => {
                          const ocular = p.glasgowOcular
                            ? parseInt(p.glasgowOcular)
                            : 0;
                          const verbal = p.glasgowVerbal
                            ? parseInt(p.glasgowVerbal)
                            : 0;
                          const motor = valor ? parseInt(valor) : 0;
                          const total = ocular + verbal + motor;
                          return {
                            ...p,
                            glasgowMotor: valor,
                            glasgowTotal: total > 0 ? total.toString() : "",
                          };
                        });
                      }
                    }}
                    className={
                      data.glasgowMotor &&
                      (parseInt(data.glasgowMotor) < 1 ||
                        parseInt(data.glasgowMotor) > 6)
                        ? "border-red-400"
                        : ""
                    }
                  />
                </div>

                {/* Total (calculado automáticamente) */}
                <div>
                  <Label className="text-sm font-medium">
                    Total
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Normal: 15
                    </span>
                  </Label>
                  <Input
                    value={data.glasgowTotal}
                    readOnly
                    className={
                      parseInt(data.glasgowTotal) < 13 &&
                      parseInt(data.glasgowTotal) > 0
                        ? "bg-gray-100 border-red-400"
                        : "bg-gray-100"
                    }
                    placeholder="Automático"
                  />
                </div>

                {/* Reacción pupilar - SELECT */}
                <div>
                  <Label className="text-sm font-medium">
                    Reacción pupilar
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Normal/Anormal
                    </span>
                  </Label>
                  <Select
                    value={data.reaccionPupilar}
                    onValueChange={(value) =>
                      setData((p: any) => ({
                        ...p,
                        reaccionPupilar: value,
                      }))
                    }
                  >
                    <SelectTrigger
                      className={
                        data.reaccionPupilar === "Anormal"
                          ? "border-red-400"
                          : ""
                      }
                    >
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Normal">Normal</SelectItem>
                      <SelectItem value="Anormal">Anormal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Llene capilar - SELECT */}
                <div>
                  <Label className="text-sm font-medium">
                    Llene capilar
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Normal: &lt; 2 seg
                    </span>
                  </Label>
                  <Select
                    value={data.lleneCapilar}
                    onValueChange={(value) =>
                      setData((p: any) => ({
                        ...p,
                        lleneCapilar: value,
                      }))
                    }
                  >
                    <SelectTrigger
                      className={
                        data.lleneCapilar === "> 2 seg" ||
                        data.lleneCapilar === "Ausente"
                          ? "border-red-400"
                          : ""
                      }
                    >
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="< 2 seg">
                        {"<"} 2 seg (Normal)
                      </SelectItem>
                      <SelectItem value="> 2 seg">
                        &gt; 2 seg (Retardado)
                      </SelectItem>
                      <SelectItem value="Ausente">Ausente</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* SAT O₂ - INPUT DE TEXTO SIN FLECHAS */}
                <div>
                  <Label className="text-sm font-medium">
                    SAT O₂ (%)
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Normal: ≥ 95%
                    </span>
                  </Label>
                  <Input
                    placeholder="98"
                    value={data.satO2}
                    onChange={(e) =>
                      setData((p: any) => ({ ...p, satO2: e.target.value }))
                    }
                    className={
                      analizarSaturacionO2(data.satO2)?.nivel === "crítico" ||
                      analizarSaturacionO2(data.satO2)?.nivel === "bajo"
                        ? "border-red-400 focus:border-red-500"
                        : ""
                    }
                  />
                </div>
              </div>

              {/* HALLAZGOS CLÍNICOS DE GLASGOW */}
              {(() => {
                const hallazgosGlasgow = [];

                // Analizar Glasgow Total
                const glasgowTotal = parseInt(data.glasgowTotal);
                if (glasgowTotal && glasgowTotal < 15) {
                  let termino = "";
                  let critico = false;

                  if (glasgowTotal <= 8) {
                    termino = "Glasgow bajo - Coma";
                    critico = true;
                  } else if (glasgowTotal <= 12) {
                    termino =
                      "Glasgow alterado - Compromiso neurológico moderado";
                    critico = true;
                  } else if (glasgowTotal <= 14) {
                    termino = "Glasgow levemente alterado";
                    critico = false;
                  }

                  if (termino) {
                    hallazgosGlasgow.push({
                      termino,
                      valor: `Glasgow: ${glasgowTotal}`,
                      critico,
                    });
                  }
                }

                // Analizar Reacción Pupilar
                if (data.reaccionPupilar === "Anormal") {
                  hallazgosGlasgow.push({
                    termino: "Reacción pupilar anormal",
                    valor: "",
                    critico: true,
                  });
                }

                // Analizar Llene Capilar
                if (data.lleneCapilar === "> 2 seg") {
                  hallazgosGlasgow.push({
                    termino: "Llene capilar retardado",
                    valor: "> 2 seg",
                    critico: false,
                  });
                } else if (data.lleneCapilar === "Ausente") {
                  hallazgosGlasgow.push({
                    termino: "Llene capilar ausente",
                    valor: "",
                    critico: true,
                  });
                }

                // Analizar Saturación O2
                const satO2Analisis = analizarSaturacionO2(data.satO2);
                if (satO2Analisis && satO2Analisis.nivel !== "normal") {
                  let termino = "";
                  if (satO2Analisis.nivel === "crítico")
                    termino = "Hipoxemia severa";
                  else if (satO2Analisis.nivel === "alto")
                    termino = "Hipoxemia moderada";
                  else if (satO2Analisis.nivel === "elevado")
                    termino = "Hipoxemia leve";

                  if (termino) {
                    hallazgosGlasgow.push({
                      termino,
                      valor: `SpO₂: ${data.satO2}%`,
                      critico: satO2Analisis.nivel === "crítico",
                    });
                  }
                }

                if (hallazgosGlasgow.length === 0) return null;

                return (
                  <div className="mt-4 border border-gray-300 rounded bg-white">
                    {/* Header */}
                    <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-300">
                      <h4 className="font-semibold text-gray-700 text-sm uppercase tracking-wide">
                        Hallazgos clínicos en Escala de Glasgow
                      </h4>
                    </div>

                    {/* Lista de hallazgos */}
                    <div className="px-4 py-3">
                      <ul className="space-y-1.5">
                        {hallazgosGlasgow.map((hallazgo, idx) => (
                          <li key={idx} className="flex items-start text-sm">
                            <span className="text-gray-500 mr-2 mt-0.5">•</span>
                            <div className="flex-1">
                              <span className="text-gray-800 font-medium">
                                {hallazgo.termino}
                              </span>
                              {hallazgo.valor && (
                                <span className="text-gray-600 ml-2">
                                  ({hallazgo.valor})
                                </span>
                              )}
                              {hallazgo.critico && (
                                <span className="ml-2 text-xs font-semibold text-red-600 uppercase">
                                  [Crítico]
                                </span>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
          <div className="bg-white/95 backdrop-blur-sm shadow-md border border-gray-200 rounded-lg">
            <div className="px-4 py-3 bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200 rounded-t-lg">
              <p className="text-green-800 font-semibold">7. EXAMEN FÍSICO</p>
            </div>
            <div className="p-4">
              <Textarea
                value={data.examenFisico}
                onChange={(e) =>
                  setData((p: any) => ({ ...p, examenFisico: e.target.value }))
                }
                className="min-h-40"
              />
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-sm shadow-md border border-gray-200 rounded-lg">
            <div className="px-4 py-3 bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200 rounded-t-lg">
              <p className="text-green-800 font-semibold">
                8. DIAGRAMA TOPOGRÁFICO / 9. ANÁLISIS DE PROBLEMAS
              </p>
            </div>

            <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <Label className="text-gray-700 font-medium">
                  Seleccione el tipo de lesión y haga clic en el diagrama para
                  señalar
                </Label>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                  {LESIONES_TOPO.map((opt) => (
                    <label key={opt.code} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="lesionCodeSel"
                        checked={data.lesionCodeSel === opt.code}
                        onChange={() =>
                          setData((p: any) => ({
                            ...p,
                            lesionCodeSel: opt.code,
                          }))
                        }
                      />
                      <span
                        className="inline-block w-3 h-3 rounded-full border"
                        style={{ backgroundColor: opt.color }}
                      />
                      <span className="font-semibold w-6 text-right">
                        {opt.code}
                      </span>
                      <span className="text-gray-700">{opt.label}</span>
                    </label>
                  ))}
                </div>

                <div
                  className="inline-block w-full 
                max-w-[340px] sm:max-w-[440px] md:max-w-[520px] lg:max-w-[640px]
                rounded-lg border border-gray-300 bg-white overflow-hidden mx-auto"
                >
                  <div className="relative" onClick={handleDiagramClickExact}>
                    <img
                      ref={imgRef}
                      src="/Cuerpo.png"
                      alt="Diagrama topográfico"
                      className="block w-full h-auto select-none pointer-events-none rounded-lg"
                    />

                    <div className="pointer-events-none absolute inset-0">
                      {data.lesionesMarcadas.map((m: any) => {
                        const info = LESIONES_TOPO.find(
                          (x) => x.code === m.code,
                        );
                        return (
                          <div
                            key={m.id}
                            className="absolute -translate-x-1/2 -translate-y-1/2"
                            style={{ left: `${m.xPct}%`, top: `${m.yPct}%` }}
                            title={`${m.code}`}
                          >
                            <div
                              className="w-10 h-10 rounded-full text-white text-sm font-bold flex items-center justify-center shadow-md ring-2 ring-white/70"
                              style={{
                                backgroundColor: info?.color || "#166534",
                              }}
                            >
                              {m.code}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-md p-3">
                  <p className="text-sm font-medium text-gray-700 mb-2">
                    Marcas colocadas
                  </p>
                  {data.lesionesMarcadas.length === 0 ? (
                    <p className="text-sm text-gray-500">Aún no hay marcas.</p>
                  ) : (
                    <ul className="space-y-1 text-sm">
                      {data.lesionesMarcadas.map((m: any, i: number) => {
                        const info = LESIONES_TOPO.find(
                          (x) => x.code === m.code,
                        );
                        return (
                          <li
                            key={m.id}
                            className="flex items-center justify-between"
                          >
                            <span className="flex items-center">
                              <span
                                className="inline-block w-3 h-3 rounded-full mr-2 align-middle border"
                                style={{
                                  backgroundColor: info?.color || "#999",
                                }}
                                aria-label={`Color ${info?.label ?? ""}`}
                              />
                              {i + 1}. <b className="ml-1">{m.code}</b> —{" "}
                              {info?.label ?? ""} &nbsp;
                              <span className="text-gray-500">
                                ({m.xPct.toFixed(1)}%, {m.yPct.toFixed(1)}%)
                              </span>
                            </span>
                            <Button
                              type="button"
                              variant="outline"
                              className="h-7 px-2 text-red-600"
                              onClick={() => removePin(m.id)}
                            >
                              ✕
                            </Button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <Label className="text-gray-700 font-medium">
                    9. Análisis de problemas
                  </Label>
                  <Textarea
                    value={data.analisisProblemas}
                    onChange={(e) =>
                      setData((p: any) => ({
                        ...p,
                        analisisProblemas: e.target.value,
                      }))
                    }
                    className="min-h-40"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-sm shadow-md border border-gray-200 rounded-lg">
            <div className="px-4 py-3 bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200 rounded-t-lg">
              <p className="text-green-800 font-semibold">
                10. PLAN DIAGNÓSTICO
              </p>
            </div>
            <div className="p-4 space-y-3">
              <div className="grid grid-cols-2 md:grid-cols-6 gap-3 text-sm">
                {[
                  ["pd_Biometria", "1. Biometría"],
                  ["pd_Uroanalisis", "2. Uroanálisis"],
                  ["pd_Glicemia", "3. Glicemia"],
                  ["pd_PerfilLipidico", "4. Perfil lipídico"],
                  ["pd_FuncionRenal", "5. Función renal"],
                  ["pd_FuncionHepatica", "6. Función hepática"],
                  ["pd_ECG", "7. Electrocardiograma"],
                  ["pd_Radiografia", "8. Radiografía"],
                  ["pd_Ecografia", "9. Ecografía"],
                  ["pd_Tomografia", "10. Tomografía"],
                  ["pd_Interconsulta", "11. Interconsulta"],
                  ["pd_Otro", "12. Otro"],
                ].map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={(data as any)[key]}
                      onChange={(e) =>
                        setData((p: any) => ({ ...p, [key]: e.target.checked }))
                      }
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-sm shadow-md border border-gray-200 rounded-lg">
            <div className="px-4 py-3 bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200 rounded-t-lg">
              <p className="text-green-800 font-semibold">
                11. DIAGNÓSTICOS PRESUNTIVOS / 12. DEFINITIVOS
              </p>
            </div>
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="font-medium text-gray-700 mb-2">Presuntivos</p>
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="mb-2">
                      <ICD10DiagnosisField
                        diagnosisValue={(data as any)[`dxPresuntivo${i}`]}
                        codeValue={(data as any)[`ciePresuntivo${i}`]}
                        onDiagnosisChange={(val) =>
                          setData((p: any) => ({
                            ...p,
                            [`dxPresuntivo${i}`]: val,
                          }))
                        }
                        onCodeChange={(val) =>
                          setData((p: any) => ({
                            ...p,
                            [`ciePresuntivo${i}`]: val,
                          }))
                        }
                        diagnosisPlaceholder={`${i}. Diagnóstico`}
                        codePlaceholder="CIE-10"
                      />
                    </div>
                  ))}
                </div>
                <div>
                  <p className="font-medium text-gray-700 mb-2">Definitivos</p>
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="mb-2">
                      <ICD10DiagnosisField
                        diagnosisValue={(data as any)[`dxDefinitivo${i}`]}
                        codeValue={(data as any)[`cieDefinitivo${i}`]}
                        onDiagnosisChange={(val) =>
                          setData((p: any) => ({
                            ...p,
                            [`dxDefinitivo${i}`]: val,
                          }))
                        }
                        onCodeChange={(val) =>
                          setData((p: any) => ({
                            ...p,
                            [`cieDefinitivo${i}`]: val,
                          }))
                        }
                        diagnosisPlaceholder={`${i}. Diagnóstico`}
                        codePlaceholder="CIE-10"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-sm shadow-md border border-gray-200 rounded-lg">
            <div className="px-4 py-3 bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200 rounded-t-lg">
              <p className="text-green-800 font-semibold">
                13. PLAN TERAPÉUTICO
              </p>
            </div>
            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
              {[1, 2, 3, 4, 5, 6, 7].map((i) => (
                <Input
                  key={i}
                  placeholder={`${i}.`}
                  value={(data as any)[`planT${i}`]}
                  onChange={(e) =>
                    setData((p: any) => ({
                      ...p,
                      [`planT${i}`]: e.target.value,
                    }))
                  }
                />
              ))}
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-sm shadow-md border border-gray-200 rounded-lg">
            <div className="px-4 py-3 bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200 rounded-t-lg">
              <p className="text-green-800 font-semibold">14. SALIDA</p>
            </div>
            <div className="p-4 space-y-4">
              <div className="flex flex-wrap gap-6 text-sm">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="salida"
                    checked={data.salida === "DOMICILIO"}
                    onChange={() =>
                      setData((p: any) => ({ ...p, salida: "DOMICILIO" }))
                    }
                  />
                  <span>Domicilio</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="salida"
                    checked={data.salida === "REFERENCIA"}
                    onChange={() =>
                      setData((p: any) => ({ ...p, salida: "REFERENCIA" }))
                    }
                  />
                  <span>Referencia</span>
                </label>

                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="salidaEst"
                    checked={data.salidaEst === "ESTABLE"}
                    onChange={() =>
                      setData((p: any) => ({ ...p, salidaEst: "ESTABLE" }))
                    }
                  />
                  <span>Estable</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="salidaEst"
                    checked={data.salidaEst === "INESTABLE"}
                    onChange={() =>
                      setData((p: any) => ({ ...p, salidaEst: "INESTABLE" }))
                    }
                  />
                  <span>Inestable</span>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div className="space-y-1 md:col-span-1">
                  <Label>Días de incapacidad</Label>
                  <Input
                    value={data.diasIncapacidad}
                    onChange={(e) =>
                      setData((p: any) => ({
                        ...p,
                        diasIncapacidad: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1 md:col-span-1">
                  <Label>Hora de salida</Label>
                  <Input
                    type="time"
                    value={data.horaSalida}
                    onChange={(e) =>
                      setData((p: any) => ({
                        ...p,
                        horaSalida: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <Label>Médico</Label>
                  <Input
                    value={data.medico}
                    onChange={(e) =>
                      setData((p: any) => ({ ...p, medico: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1 md:col-span-1">
                  <Label>Firma</Label>
                  <div className="border-2 border-dashed border-gray-300 h-12 rounded-md flex items-center justify-center text-gray-400">
                    Espacio para firma
                  </div>
                </div>
              </div>
            </div>
          </div>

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
