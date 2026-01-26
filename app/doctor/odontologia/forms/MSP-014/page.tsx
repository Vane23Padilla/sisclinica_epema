"use client";

import React, { useEffect, useRef, useState } from "react";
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
import { ICD10OdontologyDiagnosisRow } from "@/components/ICD10OdontologyDiagnosisRow";

const MEDICAL_RECORD_ID = "1";
const MSP_ODONTO_FORM_ID = "e8609e16-7edf-11f0-ba51-ca28c7cd5b59";

const setCell = (ws: ExcelJS.Worksheet, addr?: string, val?: any) => {
  if (!addr) return;
  ws.getCell(addr).value = val ?? "";
};

const markX = (ws: ExcelJS.Worksheet, addr?: string, on?: boolean) => {
  if (!addr) return;
  ws.getCell(addr).value = on ? "X" : "";
};

const strToDate = (iso?: string) => {
  if (!iso) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  return null;
};

const setDateExcel = (ws: ExcelJS.Worksheet, addr?: string, iso?: string) => {
  if (!addr) return;
  const c = ws.getCell(addr);
  const dt = strToDate(iso);
  if (dt) {
    const serial =
      (Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate()) -
        Date.UTC(1899, 11, 30)) /
      86400000;
    c.value = Math.floor(serial);
    c.numFmt = "dd/mm/yyyy";
  } else {
    c.value = iso ?? "";
    c.numFmt = "dd/mm/yyyy";
  }
};

const CELL = {
  nro: "T4",
  establecimiento: "A6",
  nombre: "D6",
  apellido: "G6",
  sexo_M: "J7",
  sexo_F: "K7",
  numeroHoja: "L6",
  nHistoriaClinica: "Q6",

  edad_lt1: "B9",
  edad_1a4: "D9",
  edad_5a9_prog: "F9",
  edad_5a14_noprog: "H9",
  edad_10a14_prog: "J9",
  edad_15a19: "L9",
  edad_gt20: "N9",
  embarazo: "P9",

  motivoConsulta: "A13",

  problemaActual: "A16",

  antAlergiaAntibiotico: "B21",
  antAlergiaAnestesia: "D21",
  antHemorragias: "F21",
  antVIH: "H21",
  antTB: "J21",
  antAsma: "L21",
  antDiabetes: "N21",
  antHTA: "P21",
  antEnfCardiaca: "R21",
  antOtro: "T21",

  ta: "B27",
  fc: "D27",
  fr: "F27",
  tb: "H27",
  tax: "J27",
  peso: "L27",
  talla: "N27",
  noAplica: "P27",

  labios: "B31",
  mejillas: "D31",
  maxSup: "F31",
  maxInf: "H31",
  lengua: "J31",

  paladar: "L31",
  piso: "N31",

  carrillos: "P31",
  glandSalivales: "R31",
  orofaringe: "T31",

  atm: "B33",
  ganglios: "D33",

  odontogramaRange: "C41:Q65",

  plan_Biometria: "B80",
  plan_QuimicaSanguinea: "D80",
  plan_RayosX: "F80",
  plan_Otro: "H80",

  dx1_text: "B89",
  dx1_cie: "F89",
  dx1_PRE: "G89",
  dx1_DEF: "H89",
  dx1_FOM: "I89",

  dx2_text: "B90",
  dx2_cie: "F90",
  dx2_PRE: "G90",
  dx2_DEF: "H90",
  dx2_FOM: "I90",

  dx3_text: "B91",
  dx3_cie: "F91",
  dx3_PRE: "G91",
  dx3_DEF: "H91",
  dx3_FOM: "I91",

  dx4_text: "B92",
  dx4_cie: "F92",
  dx4_PRE: "G92",
  dx4_DEF: "H92",
  dx4_FOM: "I92",

  planRowStart: 89,

  fechaProxSesion: "B106",
  odontologo: "H106",
  codigo: "M106",
  firma: "R106",

  notasEvolucion: "A110",
} as const;

const CELL_IHOS = {
  filaStart: 71,
  filaEnd: 76,
  placaCol: "G",
  calculoCol: "H",
  gingivitisCol: "I",
  totalRow: 77,
} as const;

const CELL_ESTADOS = {
  periodontal: { LEVE: "K70", MODERADA: "K71", SEVERA: "K72" },
  angle: { I: "M70", II: "M71", III: "M72" },
  fluorosis: { LEVE: "O70", MODERADA: "O71", SEVERA: "O72" },
} as const;

const CELL_CARIES = {
  CPOD: { C: "Q70", P: "R70", O: "S70", TOTAL: "T70" },
  ceod: { c: "Q72", e: "R72", o: "S72", TOTAL: "T72" },
} as const;

const MARKS = {
  sexo_M: CELL.sexo_M,
  sexo_F: CELL.sexo_F,
  edad: {
    lt1: CELL.edad_lt1,
    _1a4: CELL.edad_1a4,
    _5a9_prog: CELL.edad_5a9_prog,
    _5a14_noprog: CELL.edad_5a14_noprog,
    _10a14_prog: CELL.edad_10a14_prog,
    _15a19: CELL.edad_15a19,
    gt20: CELL.edad_gt20,
    embarazo: CELL.embarazo,
  },
  plan: {
    biometria: CELL.plan_Biometria,
    quimica: CELL.plan_QuimicaSanguinea,
    rayos: CELL.plan_RayosX,
    otro: CELL.plan_Otro,
  },
};

// ============ AGREGAR ESTAS FUNCIONES DESPUÉS DE LAS CONSTANTES CELL (línea ~200) ============

// ============ FUNCIONES DE ANÁLISIS DE SIGNOS VITALES ============

// Función para analizar tensión arterial
const analizarTensionArterial = (ta: string) => {
  if (!ta) return null;
  const match = ta.match(/(\d+)\/(\d+)/);
  if (!match) return null;

  const sistolica = parseInt(match[1]);
  const diastolica = parseInt(match[2]);

  if (sistolica >= 180 || diastolica >= 120) {
    return { nivel: "crítico", texto: "Crisis hipertensiva", color: "red" };
  } else if (sistolica >= 140 || diastolica >= 90) {
    return { nivel: "alto", texto: "Hipertensión arterial", color: "orange" };
  } else if (sistolica >= 130 || diastolica >= 80) {
    return {
      nivel: "elevado",
      texto: "Presión arterial elevada",
      color: "yellow",
    };
  } else if (sistolica < 90 || diastolica < 60) {
    return { nivel: "bajo", texto: "Hipotensión arterial", color: "blue" };
  }
  return null;
};

// Función para analizar frecuencia cardíaca
const analizarFrecuenciaCardiaca = (fc: string, edad: string) => {
  if (!fc) return null;
  const valor = parseInt(fc);
  if (isNaN(valor)) return null;

  const edadNum = parseInt(edad) || 30;

  if (edadNum >= 18) {
    if (valor > 120) {
      return { nivel: "crítico", texto: "Taquicardia severa", color: "red" };
    } else if (valor > 100) {
      return { nivel: "alto", texto: "Taquicardia", color: "orange" };
    } else if (valor < 50) {
      return { nivel: "crítico", texto: "Bradicardia severa", color: "red" };
    } else if (valor < 60) {
      return { nivel: "bajo", texto: "Bradicardia", color: "blue" };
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
      return { nivel: "crítico", texto: "Taquipnea severa", color: "red" };
    } else if (valor > 20) {
      return { nivel: "alto", texto: "Taquipnea", color: "orange" };
    } else if (valor < 10) {
      return { nivel: "crítico", texto: "Bradipnea severa", color: "red" };
    } else if (valor < 12) {
      return { nivel: "bajo", texto: "Bradipnea", color: "blue" };
    }
  }

  return null;
};

// Función para analizar temperatura
const analizarTemperatura = (temp: string, tipo: "bucal" | "axilar") => {
  if (!temp) return null;
  const valor = parseFloat(temp);
  if (isNaN(valor)) return null;

  if (valor >= 39) {
    return { nivel: "crítico", texto: "Fiebre alta", color: "red" };
  } else if (valor >= 38) {
    return { nivel: "alto", texto: "Fiebre", color: "red" };
  } else if (valor >= 37.5) {
    return { nivel: "elevado", texto: "Febrícula", color: "orange" };
  } else if (valor < 35) {
    return { nivel: "crítico", texto: "Hipotermia", color: "blue" };
  } else if (valor < 36) {
    return { nivel: "bajo", texto: "Temperatura baja", color: "blue" };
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

  if (imc < 16) {
    return {
      valor: imc.toFixed(1),
      nivel: "anormal",
      texto: "Delgadez severa",
      color: "red",
    };
  } else if (imc < 18.5) {
    return {
      valor: imc.toFixed(1),
      nivel: "anormal",
      texto: "Bajo peso",
      color: "blue",
    };
  } else if (imc < 25) {
    return null; // Peso normal
  } else if (imc < 27) {
    return {
      valor: imc.toFixed(1),
      nivel: "anormal",
      texto: "Sobrepeso leve",
      color: "yellow",
    };
  } else if (imc < 30) {
    return {
      valor: imc.toFixed(1),
      nivel: "anormal",
      texto: "Sobrepeso",
      color: "orange",
    };
  } else if (imc < 35) {
    return {
      valor: imc.toFixed(1),
      nivel: "anormal",
      texto: "Obesidad grado I",
      color: "orange",
    };
  } else if (imc < 40) {
    return {
      valor: imc.toFixed(1),
      nivel: "anormal",
      texto: "Obesidad grado II",
      color: "red",
    };
  } else {
    return {
      valor: imc.toFixed(1),
      nivel: "anormal",
      texto: "Obesidad grado III",
      color: "red",
    };
  }
};

type OdontoSymbol =
  | "CARIES"
  | "RESTAURACION"
  | "RETOS_RADIC"
  | "CORONA"
  | "PROTESIS_REMOV"
  | "PROTESIS_TOTAL"
  | "SELLANTE"
  | "EXTRACCION"
  | "AUSENTE"
  | "ENDODONCIA"
  | "PROTESIS_FIJA";

const ODO_SYMBOLS: Record<OdontoSymbol, { text: string; desc: string }> = {
  CARIES: { text: "O", desc: "Caries" },
  RESTAURACION: { text: "/", desc: "Restauración" },
  RETOS_RADIC: { text: "RR", desc: "Retos radiculares" },
  CORONA: { text: "C", desc: "Corona" },
  PROTESIS_REMOV: { text: "PR", desc: "Prótesis removible" },
  PROTESIS_TOTAL: { text: "PT", desc: "Prótesis total" },
  SELLANTE: { text: "*", desc: "Sellante" },
  EXTRACCION: { text: "X", desc: "Extracción" },
  AUSENTE: { text: "A", desc: "Ausente" },
  ENDODONCIA: { text: "I", desc: "Tratamiento endodóntico" },
  PROTESIS_FIJA: { text: "PF", desc: "Prótesis fija" },
};

type OdontoLayer = "PATOLOGIA" | "TRATAMIENTO";

// Nueva estructura para las áreas del diente
type ToothArea = "SUPERIOR" | "INFERIOR" | "IZQUIERDA" | "DERECHA" | "CENTRO";

interface OdontoMark {
  id: string;
  toothNumber: number; // Número del diente (11-18, 21-28, 31-38, 41-48, etc.)
  area: ToothArea; // Área del diente marcada
  symbol: OdontoSymbol;
  layer: OdontoLayer;
}

const ODO_FONT_UI_PX = 14;
const ODO_NUDGE_EM = 0.08;
const ODO_NUDGE_X_PCT = 0;

const loadImage = (url: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = url;
  });

// Mapa de coordenadas de los dientes en el odontograma (en porcentaje)

const TOOTH_POSITIONS: Record<
  number,
  { x: number; y: number; width: number; height: number }
> = {
  // Arcada superior derecha (18-11)
  18: { x: 0.7, y: 4.8, width: 4, height: 10 },
  17: { x: 6.8, y: 4.8, width: 4, height: 10 },
  16: { x: 12.7, y: 5, width: 4, height: 10 },
  15: { x: 18.6, y: 5, width: 4, height: 10 },
  14: { x: 24.7, y: 5, width: 4, height: 10 },
  13: { x: 30.8, y: 5, width: 4, height: 10 },
  12: { x: 36.8, y: 5, width: 4, height: 10 },
  11: { x: 42.8, y: 5, width: 4, height: 10 },

  // Arcada superior izquierda (21-28)
  21: { x: 52.7, y: 5, width: 4, height: 10 },
  22: { x: 58.7, y: 5, width: 4, height: 10 },
  23: { x: 64.7, y: 5, width: 4, height: 10 },
  24: { x: 70.7, y: 5, width: 4, height: 10 },
  25: { x: 76.9, y: 5, width: 4, height: 10 },
  26: { x: 83, y: 5, width: 4, height: 10 },
  27: { x: 88.9, y: 5, width: 4, height: 10 },
  28: { x: 94.9, y: 5, width: 4, height: 10 },

  // Temporales superiores (55-51)
  55: { x: 10.4, y: 23, width: 4, height: 9 },
  54: { x: 16.2, y: 23, width: 4, height: 9 },
  53: { x: 22.4, y: 23, width: 4, height: 9 },
  52: { x: 28.3, y: 23, width: 4, height: 9 },
  51: { x: 34.5, y: 23, width: 4, height: 9 },

  // Temporales superiores (61-65)
  61: { x: 62.3, y: 23, width: 4, height: 9 },
  62: { x: 68.2, y: 23, width: 4, height: 9 },
  63: { x: 74.4, y: 23, width: 4, height: 9 },
  64: { x: 80.2, y: 23, width: 4, height: 9 },
  65: { x: 86.4, y: 23, width: 4, height: 9 },

  // Temporales inferiores (85-81)
  85: { x: 10.4, y: 42, width: 4, height: 9 },
  84: { x: 16.2, y: 42, width: 4, height: 9 },
  83: { x: 22.4, y: 42, width: 4, height: 9 },
  82: { x: 28.3, y: 42, width: 4, height: 9 },
  81: { x: 34.5, y: 42, width: 4, height: 9 },

  // Temporales inferiores (71-75)
  71: { x: 62.3, y: 42, width: 4, height: 9 },
  72: { x: 68.2, y: 42, width: 4, height: 9 },
  73: { x: 74.4, y: 42, width: 4, height: 9 },
  74: { x: 80.2, y: 42, width: 4, height: 9 },
  75: { x: 86.4, y: 42, width: 4, height: 9 },

  // Arcada inferior derecha (48-41)
  48: { x: 0.7, y: 57.5, width: 4, height: 10 },
  47: { x: 6.8, y: 57.5, width: 4, height: 10 },
  46: { x: 12.7, y: 57.5, width: 4, height: 10 },
  45: { x: 18.6, y: 57.5, width: 4, height: 10 },
  44: { x: 24.7, y: 57.5, width: 4, height: 10 },
  43: { x: 30.8, y: 57.5, width: 4, height: 10 },
  42: { x: 36.8, y: 57.5, width: 4, height: 10 },
  41: { x: 42.8, y: 57.5, width: 4, height: 10 },

  // Arcada inferior izquierda (31-38)
  31: { x: 52.7, y: 57.5, width: 4, height: 10 },
  32: { x: 58.7, y: 57.5, width: 4, height: 10 },
  33: { x: 64.7, y: 57.5, width: 4, height: 10 },
  34: { x: 70.7, y: 57.5, width: 4, height: 10 },
  35: { x: 76.9, y: 57.5, width: 4, height: 10 },
  36: { x: 83, y: 57.5, width: 4, height: 10 },
  37: { x: 88.9, y: 57.5, width: 4, height: 10 },
  38: { x: 94.9, y: 57.5, width: 4, height: 10 },
};

// Definición de las filas de dientes para prótesis total
const TOOTH_ROWS = {
  SUPERIOR_DERECHA: [18, 17, 16, 15, 14, 13, 12, 11],
  SUPERIOR_IZQUIERDA: [21, 22, 23, 24, 25, 26, 27, 28],
  INFERIOR_DERECHA: [48, 47, 46, 45, 44, 43, 42, 41],
  INFERIOR_IZQUIERDA: [31, 32, 33, 34, 35, 36, 37, 38],
  TEMPORAL_SUP_DERECHA: [55, 54, 53, 52, 51],
  TEMPORAL_SUP_IZQUIERDA: [61, 62, 63, 64, 65],
  TEMPORAL_INF_DERECHA: [85, 84, 83, 82, 81],
  TEMPORAL_INF_IZQUIERDA: [71, 72, 73, 74, 75],
};

// Función para obtener la fila de un diente
function getToothRow(toothNumber: number): number[] {
  for (const row of Object.values(TOOTH_ROWS)) {
    if (row.includes(toothNumber)) {
      return row;
    }
  }
  return [];
}

// Función para renderizar el odontograma con áreas marcadas

async function renderOdontogramaPNG(
  baseUrl: string,
  marks: OdontoMark[],
): Promise<ArrayBuffer> {
  const img = await loadImage(baseUrl);

  const W = Math.max(2400, img.naturalWidth || 2400);
  const H = Math.round((img.naturalHeight / img.naturalWidth) * W);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);
  ctx.drawImage(img, 0, 0, W, H);

  // Agrupar marcas por símbolo para detectar PROTESIS_TOTAL y PROTESIS_REMOV
  const protesisTotalGroups = new Map<string, number[]>();
  const protesisRemovGroups = new Map<string, Set<number>>();

  for (const m of marks) {
    if (m.symbol === "PROTESIS_TOTAL") {
      const key = `${m.layer}-${getToothRow(m.toothNumber).join(",")}`;
      if (!protesisTotalGroups.has(key)) {
        protesisTotalGroups.set(key, []);
      }
      protesisTotalGroups.get(key)!.push(m.toothNumber);
    } else if (m.symbol === "PROTESIS_REMOV") {
      const key = `${m.layer}`;
      if (!protesisRemovGroups.has(key)) {
        protesisRemovGroups.set(key, new Set());
      }
      protesisRemovGroups.get(key)!.add(m.toothNumber);
    }
  }

  // Convertir grupos de prótesis removible en rangos continuos separados
  const protesisRemovRanges: Array<{ layer: string; teeth: number[] }> = [];

  for (const [layer, teethSet] of protesisRemovGroups.entries()) {
    const sortedTeeth = Array.from(teethSet).sort((a, b) => a - b);

    // Separar en rangos continuos
    let currentRange: number[] = [];

    for (let i = 0; i < sortedTeeth.length; i++) {
      if (currentRange.length === 0) {
        currentRange.push(sortedTeeth[i]);
      } else {
        const lastTooth = currentRange[currentRange.length - 1];
        const currentTooth = sortedTeeth[i];

        // Si son consecutivos, agregar al rango actual
        if (currentTooth === lastTooth + 1) {
          currentRange.push(currentTooth);
        } else {
          // Si no son consecutivos, guardar el rango actual e iniciar uno nuevo
          protesisRemovRanges.push({
            layer,
            teeth: [...currentRange],
          });
          currentRange = [currentTooth];
        }
      }
    }

    // Agregar el último rango
    if (currentRange.length > 0) {
      protesisRemovRanges.push({
        layer,
        teeth: currentRange,
      });
    }
  }

  // Marcar qué prótesis removibles ya se han dibujado
  const drawnProtesisRemov = new Set<string>();

  // Dibujar las marcas en cada diente
  for (const m of marks) {
    const toothPos = TOOTH_POSITIONS[m.toothNumber];
    if (!toothPos) continue;

    const toothX = (toothPos.x / 100) * W;
    const toothY = (toothPos.y / 100) * H;
    const toothW = (toothPos.width / 100) * W;
    const toothH = (toothPos.height / 100) * H;

    const color = m.layer === "PATOLOGIA" ? "#d00000" : "#0a58ca";

    // Caso especial: PROTESIS_TOTAL - dibujar línea sobre toda la fila
    if (m.symbol === "PROTESIS_TOTAL") {
      const row = getToothRow(m.toothNumber);
      const key = `${m.layer}-${row.join(",")}`;
      const groupTeeth = protesisTotalGroups.get(key) || [];

      if (groupTeeth[0] === m.toothNumber) {
        let minX = Infinity,
          maxX = -Infinity,
          avgY = 0;

        for (const toothNum of row) {
          const pos = TOOTH_POSITIONS[toothNum];
          if (pos) {
            const x = (pos.x / 100) * W;
            const y = (pos.y / 100) * H;
            const w = (pos.width / 100) * W;
            const h = (pos.height / 100) * H;

            minX = Math.min(minX, x);
            maxX = Math.max(maxX, x + w);
            avgY += y + h / 2;
          }
        }
        avgY /= row.length;

        const lineWidth = Math.max(4, Math.round(W * 0.003));
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = "round";

        ctx.beginPath();
        ctx.moveTo(minX, avgY);
        ctx.lineTo(maxX, avgY);
        ctx.stroke();
      }
      continue;
    }

    // Caso especial: PROTESIS_REMOV - línea con paréntesis en los extremos
    if (m.symbol === "PROTESIS_REMOV") {
      // Buscar a qué rango pertenece este diente
      const matchingRange = protesisRemovRanges.find(
        (range) =>
          range.layer === m.layer && range.teeth.includes(m.toothNumber),
      );

      if (!matchingRange) continue;

      const rangeKey = `${matchingRange.layer}-${matchingRange.teeth.join(
        ",",
      )}`;

      // Solo dibujar si es el primer diente del rango y no se ha dibujado antes
      if (
        matchingRange.teeth[0] === m.toothNumber &&
        !drawnProtesisRemov.has(rangeKey)
      ) {
        drawnProtesisRemov.add(rangeKey);

        let minX = Infinity,
          maxX = -Infinity,
          avgY = 0;
        let validCount = 0;

        for (const toothNum of matchingRange.teeth) {
          const pos = TOOTH_POSITIONS[toothNum];
          if (pos) {
            const x = (pos.x / 100) * W;
            const y = (pos.y / 100) * H;
            const w = (pos.width / 100) * W;
            const h = (pos.height / 100) * H;

            minX = Math.min(minX, x);
            maxX = Math.max(maxX, x + w);
            avgY += y + h / 2;
            validCount++;
          }
        }

        if (validCount > 0) {
          avgY /= validCount;

          const lineWidth = Math.max(4, Math.round(W * 0.0025));
          const fontPx = Math.max(30, Math.round(W * 0.027));
          const halo = Math.max(2, Math.round(fontPx / 10));
          const offset = Math.round(W * 0.004);

          // Línea horizontal
          ctx.strokeStyle = color;
          ctx.lineWidth = lineWidth;
          ctx.globalAlpha = 0.8;

          ctx.beginPath();
          ctx.moveTo(minX + offset, avgY);
          ctx.lineTo(maxX - offset, avgY);
          ctx.stroke();

          ctx.globalAlpha = 1.0;

          // Configuración de texto para paréntesis
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.font = `900 ${fontPx}px system-ui, -apple-system, "Segoe UI", sans-serif`;

          // Paréntesis izquierdo ")"
          ctx.lineWidth = halo;
          ctx.strokeStyle = "rgba(255,255,255,0.95)";
          ctx.strokeText("(", minX, avgY);

          ctx.fillStyle = color;
          ctx.fillText("(", minX, avgY);

          // Paréntesis derecho "("
          ctx.lineWidth = halo;
          ctx.strokeStyle = "rgba(255,255,255,0.95)";
          ctx.strokeText(")", maxX, avgY);

          ctx.fillStyle = color;
          ctx.fillText(")", maxX, avgY);
        }
      }
      continue;
    }

    // [El resto del código permanece igual: EXTRACCION, CORONA, etc...]

    // Caso especial: EXTRACCION - X que cubre todo el diente
    if (m.symbol === "EXTRACCION") {
      const lineWidth = Math.max(3, Math.round(W * 0.002));
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = "round";
      ctx.globalAlpha = 0.8;

      ctx.beginPath();
      ctx.moveTo(toothX, toothY);
      ctx.lineTo(toothX + toothW, toothY + toothH);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(toothX + toothW, toothY);
      ctx.lineTo(toothX, toothY + toothH);
      ctx.stroke();

      ctx.globalAlpha = 1.0;
      continue;
    }

    if (m.symbol === "RETOS_RADIC") {
      const cx = toothX + toothW / 2;
      const cy = toothY + toothH / 2;
      const fontPx = Math.max(18, Math.round(W * 0.016));
      const halo = Math.max(2, Math.round(fontPx / 6));

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `900 ${fontPx}px system-ui, -apple-system, "Segoe UI", sans-serif`;

      ctx.lineWidth = halo;
      ctx.strokeStyle = "rgba(255,255,255,0.95)";
      ctx.strokeText("RR", cx, cy);

      ctx.fillStyle = color;
      ctx.fillText("RR", cx, cy);
      continue;
    }

    if (m.symbol === "CORONA") {
      const cx = toothX + toothW / 2;
      const cy = toothY + toothH / 2;
      const fontPx = Math.max(20, Math.round(W * 0.018));
      const halo = Math.max(2, Math.round(fontPx / 6));

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `900 ${fontPx}px system-ui, -apple-system, "Segoe UI", sans-serif`;

      ctx.lineWidth = halo;
      ctx.strokeStyle = "rgba(255,255,255,0.95)";
      ctx.strokeText("C", cx, cy);

      ctx.fillStyle = color;
      ctx.fillText("C", cx, cy);
      continue;
    }

    if (m.symbol === "SELLANTE") {
      const cx = toothX + toothW / 2;
      const cy = toothY + toothH / 1.4;
      const fontPx = Math.max(40, Math.round(W * 0.036));
      const halo = Math.max(2, Math.round(fontPx / 6));

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `900 ${fontPx}px system-ui, -apple-system, "Segoe UI", sans-serif`;

      ctx.lineWidth = halo;
      ctx.strokeStyle = "rgba(255,255,255,0.95)";
      ctx.strokeText("*", cx, cy);

      ctx.fillStyle = color;
      ctx.fillText("*", cx, cy);
      continue;
    }

    if (m.symbol === "AUSENTE") {
      const cx = toothX + toothW / 2;
      const cy = toothY + toothH / 2;
      const fontPx = Math.max(20, Math.round(W * 0.018));
      const halo = Math.max(2, Math.round(fontPx / 6));

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `900 ${fontPx}px system-ui, -apple-system, "Segoe UI", sans-serif`;

      ctx.lineWidth = halo;
      ctx.strokeStyle = "rgba(255,255,255,0.95)";
      ctx.strokeText("A", cx, cy);

      ctx.fillStyle = color;
      ctx.fillText("A", cx, cy);
      continue;
    }

    if (m.symbol === "ENDODONCIA") {
      const cx = toothX + toothW / 2;
      const topY = toothY + toothH * 0.15;
      const bottomY = toothY + toothH * 0.55;
      const lineWidth = Math.max(3, Math.round(W * 0.002));

      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = "round";

      ctx.beginPath();
      ctx.moveTo(cx, topY);
      ctx.lineTo(cx, bottomY);
      ctx.stroke();
      continue;
    }

    if (m.symbol === "PROTESIS_FIJA") {
      ctx.fillStyle = "#2d2d2dff";
      ctx.globalAlpha = 0.8;
      ctx.fillRect(toothX, toothY, toothW, toothH);
      ctx.globalAlpha = 1.0;
      continue;
    }

    if (m.symbol === "CARIES" || m.symbol === "RESTAURACION") {
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.7;

      const insetFactor = 0.35;
      const centerX = toothX + toothW / 2;
      const centerY = toothY + toothH / 2;
      const isTemporalTooth = m.toothNumber >= 51 && m.toothNumber <= 85;

      if (isTemporalTooth) {
        switch (m.area) {
          case "SUPERIOR":
            ctx.beginPath();
            ctx.ellipse(
              centerX,
              toothY + toothH * 0.15,
              toothW * 0.32,
              toothH * 0.15,
              0,
              0,
              Math.PI * 2,
            );
            ctx.fill();
            break;
          case "INFERIOR":
            ctx.beginPath();
            ctx.ellipse(
              centerX,
              toothY + toothH * 0.8,
              toothW * 0.32,
              toothH * 0.15,
              0,
              0,
              Math.PI * 2,
            );
            ctx.fill();
            break;
          case "IZQUIERDA":
            ctx.beginPath();
            ctx.ellipse(
              toothX + toothW * 0.17,
              centerY,
              toothW * 0.17,
              toothH * 0.3,
              0,
              0,
              Math.PI * 2,
            );
            ctx.fill();
            break;
          case "DERECHA":
            ctx.beginPath();
            ctx.ellipse(
              toothX + toothW * 0.8,
              centerY,
              toothW * 0.17,
              toothH * 0.3,
              0,
              0,
              Math.PI * 2,
            );
            ctx.fill();
            break;
          case "CENTRO":
            ctx.fillRect(
              toothX + toothW * 0.35,
              toothY + toothH * 0.3,
              toothW * 0.3,
              toothH * 0.3,
            );
            break;
        }
      } else {
        switch (m.area) {
          case "SUPERIOR":
            ctx.beginPath();
            ctx.moveTo(toothX, toothY);
            ctx.lineTo(toothX + toothW, toothY);
            ctx.lineTo(
              toothX + toothW * (1 - insetFactor),
              toothY + toothH * insetFactor,
            );
            ctx.lineTo(
              toothX + toothW * insetFactor,
              toothY + toothH * insetFactor,
            );
            ctx.closePath();
            ctx.fill();
            break;
          case "INFERIOR":
            ctx.beginPath();
            ctx.moveTo(toothX, toothY + toothH);
            ctx.lineTo(toothX + toothW, toothY + toothH);
            ctx.lineTo(
              toothX + toothW * (1 - insetFactor),
              toothY + toothH * (1 - insetFactor),
            );
            ctx.lineTo(
              toothX + toothW * insetFactor,
              toothY + toothH * (1 - insetFactor),
            );
            ctx.closePath();
            ctx.fill();
            break;
          case "IZQUIERDA":
            ctx.beginPath();
            ctx.moveTo(toothX, toothY);
            ctx.lineTo(toothX, toothY + toothH);
            ctx.lineTo(
              toothX + toothW * insetFactor,
              toothY + toothH * (1 - insetFactor),
            );
            ctx.lineTo(
              toothX + toothW * insetFactor,
              toothY + toothH * insetFactor,
            );
            ctx.closePath();
            ctx.fill();
            break;
          case "DERECHA":
            ctx.beginPath();
            ctx.moveTo(toothX + toothW, toothY);
            ctx.lineTo(toothX + toothW, toothY + toothH);
            ctx.lineTo(
              toothX + toothW * (1 - insetFactor),
              toothY + toothH * (1 - insetFactor),
            );
            ctx.lineTo(
              toothX + toothW * (1 - insetFactor),
              toothY + toothH * insetFactor,
            );
            ctx.closePath();
            ctx.fill();
            break;
          case "CENTRO":
            ctx.fillRect(
              toothX + toothW * 0.35,
              toothY + toothH * 0.35,
              toothW * 0.3,
              toothH * 0.3,
            );
            break;
        }
      }

      ctx.globalAlpha = 1.0;
      continue;
    }

    const fontPx = Math.max(14, Math.round(W * 0.013));
    const halo = Math.max(2, Math.round(fontPx / 6));

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${fontPx}px system-ui, -apple-system, "Segoe UI", sans-serif`;

    const x = toothX + toothW / 2;
    const y = toothY + toothH / 2;
    const sym = ODO_SYMBOLS[m.symbol]?.text ?? "?";

    ctx.lineWidth = halo;
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.strokeText(sym, x, y);

    ctx.fillStyle = color;
    ctx.fillText(sym, x, y);
  }

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => {
      if (b) resolve(b);
      else reject(new Error("Failed to create blob"));
    }, "image/png");
  });

  return await blob.arrayBuffer();
}

type EdadGrupo =
  | "LT1"
  | "1A4"
  | "5A9_PROG"
  | "5A14_NOPROG"
  | "10A14_PROG"
  | "15A19"
  | "GT20"
  | "";

type Denticion = "PERMANENTE" | "TEMPORAL";
type Severidad = "" | "LEVE" | "MODERADA" | "SEVERA";
type Angle = "" | "I" | "II" | "III";
type IHOSFila = {
  piezas: [number, number, number];
  placa: number | "";
  calculo: number | "";
  gingivitis: number | "";
};

interface FormOdonto {
  nro: string;
  establecimiento: string;
  nombre: string;
  apellido: string;
  sexo: "M" | "F" | "";
  numeroHoja: string;
  nHistoriaClinica: string;

  edadGrupo: EdadGrupo;
  embarazo: boolean;

  motivoConsulta: string;
  problemaActual: string;

  antecedentes: Record<string, boolean>;
  signos: {
    ta?: string;
    fc?: string;
    fr?: string;
    tb?: string;
    tax?: string;
    peso?: string;
    talla?: string;
    noAplica?: boolean;
  };

  examen: Record<string, string>;
  planDiag?: Record<string, boolean>;

  diagnosticos: Array<{
    texto: string;
    cie?: string;
    PRE?: string;
    DEF?: string;
    FOM?: string;
  }>;

  tratamientos: Array<{
    medic?: string;
    conc?: string;
    pres?: string;
    via?: string;
    dosis?: string;
    frec?: string;
    dias?: string;
  }>;

  planTto: {
    interTopicFluor?: boolean;
    procedSellantes?: boolean;
    internReferencia?: boolean;
    consExtServicio?: boolean;
    interConsulta?: boolean;
    procedimiento?: boolean;
    internacion?: boolean;
    consExt?: boolean;

    diasIncap?: string;
  };

  indicadores: {
    ihos: IHOSFila[];
    periodontal: Severidad;
    malOclusion: Angle;
    fluorosis: Severidad;
    CPOD: {
      C: number | "";
      P: number | "";
      O: number | "";
      TOTAL: number | "";
    };
    ceod: {
      c: number | "";
      e: number | "";
      o: number | "";
      TOTAL: number | "";
    };
  };

  fechaProxSesion?: string;
  odontologo?: string;
  codigo?: string;
  firma?: string;
  notasEvolucion?: string;

  marcas: OdontoMark[];
  selectedToothNumber?: number; // Diente actualmente seleccionado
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

// Function to write text down in multiple cells, one line per cell
function writeLinesDown(
  ws: ExcelJS.Worksheet,
  startAddr: string,
  text: string,
  opts?: { maxCharsPerLine?: number; stopBeforeAddr?: string },
) {
  const { col, row } = parseCellAddress(startAddr);
  const maxCharsPerLine = opts?.maxCharsPerLine ?? 70;

  const lines = splitTextIntoLines(text, maxCharsPerLine);

  console.log(`📝 writeLinesDown: Starting at ${startAddr}`);
  console.log(`📝 Text length: ${text.length} chars`);
  console.log(`📝 Max chars per line: ${maxCharsPerLine}`);
  console.log(`📝 Generated ${lines.length} lines`);

  const hardStopRow = opts?.stopBeforeAddr
    ? parseCellAddress(opts.stopBeforeAddr).row
    : Number.POSITIVE_INFINITY;

  // Clear ALL cells in the entire range first (from start to stop)
  for (let r = row; r < hardStopRow; r++) {
    const cell = ws.getCell(`${col}${r}`);
    cell.value = "";
    cell.alignment = { wrapText: false, vertical: "top" };
    cell.font = { name: "Arial", size: 10 };
  }

  // Write each line to a separate cell
  let r = row;
  for (const line of lines) {
    if (r >= hardStopRow) break;
    const cell = ws.getCell(`${col}${r}`);
    cell.value = line || "";
    cell.alignment = { wrapText: false, vertical: "top" };
    cell.font = { name: "Arial", size: 10 };
    console.log(`📝 Writing to ${col}${r}: "${line.substring(0, 30)}..."`);
    r++;
  }

  console.log(
    `✅ writeLinesDown: Completed. Wrote ${lines.length} lines from ${startAddr}`,
  );
}

// Alternative simpler function - respects Enter key line breaks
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

async function exportOdontoExcel(data: FormOdonto) {
  const resp = await fetch("/MSP-014.xlsx");
  if (!resp.ok) throw new Error("No se pudo cargar la plantilla MSP-014.xlsx");
  const ab = await resp.arrayBuffer();

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(ab);
  const ws = wb.getWorksheet(1);

  setCell(ws, CELL.nro, data.nro);
  setCell(ws, CELL.establecimiento, data.establecimiento);
  setCell(ws, CELL.nombre, data.nombre);
  setCell(ws, CELL.apellido, data.apellido);
  markX(ws, CELL.sexo_M, data.sexo === "M");
  markX(ws, CELL.sexo_F, data.sexo === "F");
  setCell(ws, CELL.numeroHoja, data.numeroHoja);
  setCell(ws, CELL.nHistoriaClinica, data.nHistoriaClinica);

  markX(ws, MARKS.edad.lt1, data.edadGrupo === "LT1");
  markX(ws, MARKS.edad._1a4, data.edadGrupo === "1A4");
  markX(ws, MARKS.edad._5a9_prog, data.edadGrupo === "5A9_PROG");
  markX(ws, MARKS.edad._5a14_noprog, data.edadGrupo === "5A14_NOPROG");
  markX(ws, MARKS.edad._10a14_prog, data.edadGrupo === "10A14_PROG");
  markX(ws, MARKS.edad._15a19, data.edadGrupo === "15A19");
  markX(ws, MARKS.edad.gt20, data.edadGrupo === "GT20");
  setCell(ws, MARKS.edad.embarazo, data.embarazo ? "SI" : "NO");

  // Write motivo de consulta respecting Enter key line breaks from A13 to A14 (2 rows)
  console.log("🔵 About to write motivoConsulta:", data.motivoConsulta);
  writeTextInMultipleCells(ws, "A", 13, data.motivoConsulta || "", 240, 2);

  // Write problema actual respecting Enter key line breaks from A16 to A19 (4 rows)
  console.log("🔵 About to write problemaActual:", data.problemaActual);
  writeTextInMultipleCells(ws, "A", 16, data.problemaActual || "", 240, 4);

  const A = data.antecedentes || {};
  markX(ws, CELL.antAlergiaAntibiotico, !!A.alergiaAntibiotico);
  markX(ws, CELL.antAlergiaAnestesia, !!A.alergiaAnestesia);
  markX(ws, CELL.antHemorragias, !!A.hemorragias);
  markX(ws, CELL.antVIH, !!A.vih);
  markX(ws, CELL.antTB, !!A.tb);
  markX(ws, CELL.antAsma, !!A.asma);
  markX(ws, CELL.antDiabetes, !!A.diabetes);
  markX(ws, CELL.antHTA, !!A.hta);
  markX(ws, CELL.antEnfCardiaca, !!A.enfCardiaca);
  markX(ws, CELL.antOtro, !!A.otro);

  const S = data.signos;
  setCell(ws, CELL.ta, S.ta);
  setCell(ws, CELL.fc, S.fc);
  setCell(ws, CELL.fr, S.fr);
  setCell(ws, CELL.tb, S.tb);
  setCell(ws, CELL.tax, S.tax);
  setCell(ws, CELL.peso, S.peso);
  setCell(ws, CELL.talla, S.talla);
  markX(ws, CELL.noAplica, S.noAplica);

  const EX = data.examen || {};
  setCell(ws, CELL.labios, EX.labios);
  setCell(ws, CELL.mejillas, EX.mejillas);
  setCell(ws, CELL.maxSup, EX.maxSup);
  setCell(ws, CELL.maxInf, EX.maxInf);
  setCell(ws, CELL.lengua, EX.lengua);
  setCell(ws, CELL.paladar, EX.paladar);
  setCell(ws, CELL.piso, EX.piso);
  setCell(ws, CELL.carrillos, EX.carrillos);
  setCell(ws, CELL.glandSalivales, EX.glandSalivales);
  setCell(ws, CELL.orofaringe, EX.orofaringe);
  setCell(ws, CELL.atm, EX.atm);
  setCell(ws, CELL.ganglios, EX.ganglios);

  try {
    console.log("Renderizando odontograma con", data.marcas.length, "marcas");

    // ========================================
    // PASO 1: LIMPIAR CELDAS DEL ODONTOGRAMA
    // ========================================
    const rangeParts = CELL.odontogramaRange.split(":");
    if (rangeParts.length === 2) {
      const startCell = rangeParts[0];
      const endCell = rangeParts[1];

      const startMatch = startCell.match(/([A-Z]+)(\d+)/);
      const endMatch = endCell.match(/([A-Z]+)(\d+)/);

      if (startMatch && endMatch) {
        const startCol = startMatch[1];
        const startRow = parseInt(startMatch[2]);
        const endCol = endMatch[1];
        const endRow = parseInt(endMatch[2]);

        // Convertir letras de columna a números
        const colToNum = (col: string) => {
          let num = 0;
          for (let i = 0; i < col.length; i++) {
            num = num * 26 + (col.charCodeAt(i) - 64);
          }
          return num;
        };

        const startColNum = colToNum(startCol);
        const endColNum = colToNum(endCol);

        // LIMPIAR TODAS LAS CELDAS
        let celdasLimpiadas = 0;
        for (let row = startRow; row <= endRow; row++) {
          for (let col = startColNum; col <= endColNum; col++) {
            const cell = ws.getRow(row).getCell(col);
            cell.value = null; // Eliminar contenido
            cell.style = {}; // Eliminar estilos
            celdasLimpiadas++;
          }
        }
        console.log(
          `✅ Limpiadas ${celdasLimpiadas} celdas en rango ${CELL.odontogramaRange}`,
        );
      }
    }

    // ========================================
    // PASO 2: RENDERIZAR ODONTOGRAMA
    // ========================================
    const odontogramaBuffer = await renderOdontogramaPNG(
      "/Odontograma.png",
      data.marcas,
    );
    console.log("✅ Odontograma renderizado exitosamente");

    // ========================================
    // PASO 3: INSERTAR IMAGEN CON CONFIGURACIÓN PARA IMPRESIÓN
    // ========================================
    const imgId = wb.addImage({
      buffer: odontogramaBuffer,
      extension: "png",
    });

    // Insertar la imagen con coordenadas exactas para mejor impresión
    // tl = top-left (esquina superior izquierda)
    // br = bottom-right (esquina inferior derecha)
    // col: C=2, Q=16 (columnas empiezan en 0)
    // row: 41=40, 65=64 (filas empiezan en 0)
    ws.addImage(imgId, {
      tl: { col: 2, row: 40 }, // C41
      br: { col: 16, row: 64 }, // Q65
      editAs: "absolute", // Imagen de alta resolución que mantiene calidad en impresión
    });

    console.log("✅ Imagen insertada en Excel con configuración de impresión");
  } catch (e) {
    console.error("❌ Error completo al renderizar odontograma:", e);
    toast.error("No se pudo renderizar el odontograma");
  }

  const IHOS = data.indicadores.ihos || [];
  for (let i = 0; i < IHOS.length; i++) {
    const fila = IHOS[i];
    const row = CELL_IHOS.filaStart + i;
    setCell(ws, `${CELL_IHOS.placaCol}${row}`, fila.placa);
    setCell(ws, `${CELL_IHOS.calculoCol}${row}`, fila.calculo);
    setCell(ws, `${CELL_IHOS.gingivitisCol}${row}`, fila.gingivitis);
  }

  const totIHOS = IHOS.reduce(
    (acc, f) => ({
      placa: acc.placa + (f.placa === "" ? 0 : Number(f.placa)),
      calculo: acc.calculo + (f.calculo === "" ? 0 : Number(f.calculo)),
      gingivitis:
        acc.gingivitis + (f.gingivitis === "" ? 0 : Number(f.gingivitis)),
    }),
    { placa: 0, calculo: 0, gingivitis: 0 },
  );
  setCell(ws, `${CELL_IHOS.placaCol}${CELL_IHOS.totalRow}`, totIHOS.placa);
  setCell(ws, `${CELL_IHOS.calculoCol}${CELL_IHOS.totalRow}`, totIHOS.calculo);
  setCell(
    ws,
    `${CELL_IHOS.gingivitisCol}${CELL_IHOS.totalRow}`,
    totIHOS.gingivitis,
  );

  if (data.indicadores.periodontal) {
    const addr = CELL_ESTADOS.periodontal[data.indicadores.periodontal];
    if (addr) markX(ws, addr, true);
  }
  if (data.indicadores.malOclusion) {
    const addr = CELL_ESTADOS.angle[data.indicadores.malOclusion];
    if (addr) markX(ws, addr, true);
  }
  if (data.indicadores.fluorosis) {
    const addr = CELL_ESTADOS.fluorosis[data.indicadores.fluorosis];
    if (addr) markX(ws, addr, true);
  }

  setCell(ws, CELL_CARIES.CPOD.C, data.indicadores.CPOD.C);
  setCell(ws, CELL_CARIES.CPOD.P, data.indicadores.CPOD.P);
  setCell(ws, CELL_CARIES.CPOD.O, data.indicadores.CPOD.O);
  setCell(ws, CELL_CARIES.CPOD.TOTAL, data.indicadores.CPOD.TOTAL);

  setCell(ws, CELL_CARIES.ceod.c, data.indicadores.ceod.c);
  setCell(ws, CELL_CARIES.ceod.e, data.indicadores.ceod.e);
  setCell(ws, CELL_CARIES.ceod.o, data.indicadores.ceod.o);
  setCell(ws, CELL_CARIES.ceod.TOTAL, data.indicadores.ceod.TOTAL);

  const PD = data.planDiag || {};
  markX(ws, MARKS.plan.biometria, !!PD.biometria);
  markX(ws, MARKS.plan.quimica, !!PD.quimica);
  markX(ws, MARKS.plan.rayos, !!PD.rayos);
  markX(ws, MARKS.plan.otro, !!PD.otro);

  const DX = data.diagnosticos || [];
  [
    { row: 89, dx: DX[0] },
    { row: 90, dx: DX[1] },
    { row: 91, dx: DX[2] },
    { row: 92, dx: DX[3] },
  ].forEach(({ row, dx }) => {
    if (!dx) return;
    setCell(ws, `B${row}`, dx.texto);
    setCell(ws, `F${row}`, dx.cie);
    setCell(ws, `G${row}`, dx.PRE);
    setCell(ws, `H${row}`, dx.DEF);
    setCell(ws, `I${row}`, dx.FOM);
  });

  const TTO = data.tratamientos || [];
  let ttoRow = CELL.planRowStart + 5;
  for (const t of TTO) {
    setCell(ws, `B${ttoRow}`, t.medic);
    setCell(ws, `D${ttoRow}`, t.conc);
    setCell(ws, `E${ttoRow}`, t.pres);
    setCell(ws, `F${ttoRow}`, t.via);
    setCell(ws, `G${ttoRow}`, t.dosis);
    setCell(ws, `H${ttoRow}`, t.frec);
    setCell(ws, `I${ttoRow}`, t.dias);
    ttoRow++;
  }

  setDateExcel(ws, CELL.fechaProxSesion, data.fechaProxSesion);
  setCell(ws, CELL.odontologo, data.odontologo);
  setCell(ws, CELL.codigo, data.codigo);

  // Write notas de evolución respecting Enter key line breaks from A110 to A130 (21 rows)
  // Each Enter creates a new cell. If a line is >80 chars, it will be split automatically
  console.log("🔵 About to write notasEvolucion:", data.notasEvolucion);
  writeTextInMultipleCells(ws, "A", 110, data.notasEvolucion || "", 240, 21);

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `MSP-014_${data.apellido}_${data.nombre}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function OdontoForm() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const cedulaInit = searchParams.get("cedula") || "";

  const { loadPatientByCedulaWithFormStats } = usePatients();
  const {
    registerCompleteForm,
    updateCompleteForm,
    errorRegisterCompleteForm,
    errorUpdateCompleteForm,
  } = useCompleteForms();

  const [isLoading, setIsLoading] = useState(false);
  const [isSavingData, setIsSavingData] = useState(false);

  const [ids, setIds] = useState<{
    patientId?: string;
    doctorId?: string;
  }>({});
  const [resolviendoIds, setResolviendoIds] = useState(true);
  const resolvedOnceRef = useRef(false);

  const [data, setData] = useState<FormOdonto>(() => {
    const defaultData: FormOdonto = {
      nro: "",
      establecimiento: "EP - EMA",
      nombre: "",
      apellido: "",
      sexo: "",
      numeroHoja: "",
      nHistoriaClinica: "",

      edadGrupo: "",
      embarazo: false,

      motivoConsulta: "",
      problemaActual: "",

      antecedentes: {
        alergiaAntibiotico: false,
        alergiaAnestesia: false,
        hemorragias: false,
        vih: false,
        tb: false,
        asma: false,
        diabetes: false,
        hta: false,
        enfCardiaca: false,
        otro: false,
      },
      signos: {},

      examen: {},
      indicadores: {
        ihos: [
          { piezas: [16, 11, 55], placa: "", calculo: "", gingivitis: "" },
          { piezas: [26, 27, 65], placa: "", calculo: "", gingivitis: "" },
          { piezas: [36, 37, 75], placa: "", calculo: "", gingivitis: "" },
          { piezas: [31, 41, 71], placa: "", calculo: "", gingivitis: "" },
          { piezas: [46, 47, 85], placa: "", calculo: "", gingivitis: "" },
        ],
        periodontal: "",
        malOclusion: "",
        fluorosis: "",
        CPOD: { C: "", P: "", O: "", TOTAL: "" },
        ceod: { c: "", e: "", o: "", TOTAL: "" },
      },

      planDiag: {},
      diagnosticos: [],
      tratamientos: [],
      planTto: {
        interConsulta: false,
        interTopicFluor: false,
        procedimiento: false,
        procedSellantes: false,
        internacion: false,
        internReferencia: false,
        consExt: false,
        consExtServicio: false,
        diasIncap: "",
      },

      fechaProxSesion: "",
      odontologo: "Mayra Cajamarca Moyolema",
      codigo: "",
      firma: "",
      notasEvolucion: "",

      marcas: [],
      selectedToothNumber: undefined,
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

  function piezasPorDenticion(d: Denticion) {
    return d === "TEMPORAL"
      ? [55, 51, 65, 75, 71, 85]
      : [16, 11, 26, 36, 31, 46];
  }

  const [idForm, setIdFrom] = useState<string>(() => {
    const action = sessionStorage.getItem("action");
    if (typeof window !== "undefined" && action === "edit") {
      return sessionStorage.getItem("idForm") || "";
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
              return JSON.parse(raw)?.id;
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
          setData((prev) => ({  // 👈 CORREGIDO: era setFormData, ahora es setData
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

            setData((prev) => ({
              ...prev,
              nombre: prev.nombre || `${patientData.nombres ?? ""}`.trim(),
              apellido:
                prev.apellido || `${patientData.apellidos ?? ""}`.trim(),
              sexo:
                prev.sexo ||
                (patientData.genero === "Masculino"
                  ? "M"
                  : patientData.genero === "Femenino"
                    ? "F"
                    : ""),
              nro: prev.nro && prev.nro !== "" ? prev.nro : "1",
              nHistoriaClinica:
                prev.nHistoriaClinica && prev.nHistoriaClinica !== ""
                  ? prev.nHistoriaClinica
                  : "1",
            }));

            setResolviendoIds(false);
            return;
          } catch (error) {
            console.error("Error al parsear datos de sessionStorage:", error);
          }
        }

        // SOLO SI NO HAY DATOS EN SESSIONSTORAGE, LLAMAR A LA API
        let patientId: string | undefined;
        if (cedulaInit || cedulaSS) {
          const paciente = await loadPatientByCedulaWithFormStats(
            cedulaInit || cedulaSS,
            "MSP-014",
            doctorId ?? "",
          );
          patientId =
            paciente?.id ?? paciente?.data?.id ?? paciente?.patient?.id;
          setIds({ patientId, doctorId });
          if (paciente) {
            setData((prev) => ({
              ...prev,
              nombre: prev.nombre || `${paciente?.nombres ?? ""}`.trim(),
              apellido: prev.apellido || `${paciente?.apellidos ?? ""}`.trim(),
              sexo:
                prev.sexo ||
                ((paciente?.genero ?? "").toLowerCase().startsWith("m")
                  ? "M"
                  : (paciente?.genero ?? "").toLowerCase().startsWith("f")
                    ? "F"
                    : ""),
              nro:
                prev.nro && prev.nro !== ""
                  ? prev.nro
                  : (paciente?.siguienteNumeroFormulario?.toString() ?? ""),
              nHistoriaClinica:
                prev.nHistoriaClinica && prev.nHistoriaClinica !== ""
                  ? prev.nHistoriaClinica
                  : (paciente?.siguienteNumeroFormulario?.toString() ?? ""),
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

  const [symbolSel, setSymbolSel] = useState<OdontoSymbol>("CARIES");
  const [layerSel, setLayerSel] = useState<OdontoLayer>("PATOLOGIA");
  const [areaSel, setAreaSel] = useState<ToothArea>("SUPERIOR");
  const [rangeStart, setRangeStart] = useState<number | null>(null);
  const [rangeEnd, setRangeEnd] = useState<number | null>(null);

  const imgRef = useRef<HTMLImageElement | null>(null);

  // Función para detectar el diente según las coordenadas del clic
  function detectToothFromClick(xPct: number, yPct: number): number | null {
    for (const [toothNum, pos] of Object.entries(TOOTH_POSITIONS)) {
      const num = parseInt(toothNum);
      if (
        xPct >= pos.x &&
        xPct <= pos.x + pos.width &&
        yPct >= pos.y &&
        yPct <= pos.y + pos.height
      ) {
        return num;
      }
    }
    return null;
  }

  function handleOdontogramaClick(e: React.MouseEvent) {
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

    // Detectar el diente clickeado
    const toothNumber = detectToothFromClick(xPct, yPct);

    if (toothNumber) {
      setData((p: any) => ({
        ...p,
        selectedToothNumber: toothNumber,
      }));
    }
  }

  // Función para agregar una marca en el diente seleccionado

  const addMarkToSelectedTooth = () => {
    // Caso especial: PROTESIS_REMOV requiere rango
    if (symbolSel === "PROTESIS_REMOV") {
      if (!rangeStart || !rangeEnd) {
        toast.error(
          "Para prótesis removible, debes seleccionar el rango de dientes (desde - hasta)",
        );
        return;
      }

      // Validar que el rango sea válido
      if (rangeStart > rangeEnd) {
        toast.error("El diente inicial debe ser menor o igual al diente final");
        return;
      }

      // Obtener todos los dientes en el rango
      const allTeeth = Object.keys(TOOTH_POSITIONS)
        .map(Number)
        .sort((a, b) => a - b);
      const teethInRange = allTeeth.filter(
        (t) => t >= rangeStart && t <= rangeEnd,
      );

      if (teethInRange.length === 0) {
        toast.error("No hay dientes válidos en el rango seleccionado");
        return;
      }

      // Agregar marca a todos los dientes en el rango
      const newMarks = teethInRange.map((toothNum) => ({
        id: crypto.randomUUID(),
        toothNumber: toothNum,
        area: "CENTRO" as ToothArea,
        symbol: symbolSel,
        layer: layerSel,
      }));

      setData((p: any) => ({
        ...p,
        marcas: [...p.marcas, ...newMarks],
      }));

      toast.success(
        `Prótesis removible agregada del diente ${rangeStart} al ${rangeEnd}`,
      );
      setRangeStart(null);
      setRangeEnd(null);
      return;
    }

    // Caso especial: PROTESIS_TOTAL marca toda la fila
    if (symbolSel === "PROTESIS_TOTAL") {
      if (!data.selectedToothNumber) {
        toast.error("Primero selecciona un diente haciendo clic en él");
        return;
      }

      const row = getToothRow(data.selectedToothNumber);
      if (row.length === 0) {
        toast.error("No se pudo determinar la fila del diente");
        return;
      }

      // Agregar marca a todos los dientes de la fila
      const newMarks = row.map((toothNum) => ({
        id: crypto.randomUUID(),
        toothNumber: toothNum,
        area: "CENTRO" as ToothArea,
        symbol: symbolSel,
        layer: layerSel,
      }));

      setData((p: any) => ({
        ...p,
        marcas: [...p.marcas, ...newMarks],
      }));

      toast.success(
        `Prótesis total agregada a toda la fila (${row.length} dientes)`,
      );
      return;
    }

    // Para el resto de símbolos, validar que haya un diente seleccionado
    if (!data.selectedToothNumber) {
      toast.error("Primero selecciona un diente haciendo clic en él");
      return;
    }

    // Para CARIES y RESTAURACION, verificar si ya existe una marca en esta área específica
    // Para otros símbolos, verificar si ya existe ese símbolo en el diente
    let existingMark;

    if (symbolSel === "CARIES" || symbolSel === "RESTAURACION") {
      existingMark = data.marcas.find(
        (m) =>
          m.toothNumber === data.selectedToothNumber &&
          m.symbol === symbolSel &&
          m.area === areaSel,
      );

      if (existingMark) {
        const nombre = symbolSel === "CARIES" ? "caries" : "restauración";
        toast.warning(`Esta área del diente ya tiene ${nombre} marcada`);
        return;
      }
    } else {
      // Para otros símbolos, verificar si ya existe ese mismo símbolo en el diente
      existingMark = data.marcas.find(
        (m) =>
          m.toothNumber === data.selectedToothNumber && m.symbol === symbolSel,
      );

      if (existingMark) {
        toast.warning(
          `El diente ya tiene marcado: ${ODO_SYMBOLS[symbolSel].desc}`,
        );
        return;
      }
    }

    setData((p: any) => ({
      ...p,
      marcas: [
        ...p.marcas,
        {
          id: crypto.randomUUID(),
          toothNumber: data.selectedToothNumber!,
          area:
            symbolSel === "CARIES" || symbolSel === "RESTAURACION"
              ? areaSel
              : "CENTRO", // Guardar área para CARIES y RESTAURACION
          symbol: symbolSel,
          layer: layerSel,
        },
      ],
    }));

    const areaText =
      symbolSel === "CARIES" || symbolSel === "RESTAURACION"
        ? ` - ${areaSel}`
        : "";
    toast.success(
      `${ODO_SYMBOLS[symbolSel].desc} agregada al diente ${data.selectedToothNumber}${areaText}`,
    );
  };

  const removeMark = (id: string) =>
    setData((p) => ({ ...p, marcas: p.marcas.filter((m) => m.id !== id) }));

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
      msp_form_id: MSP_ODONTO_FORM_ID,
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
        msp_form_id: MSP_ODONTO_FORM_ID,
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
          errorRegisterCompleteForm || "Error al registrar el formulario",
        );
        return;
      }
      toast.success("Formulario guardado");
      clearFormSessionStorage();
      handleCancel();

      await exportOdontoExcel(data);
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-emerald-100 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white/95 backdrop-blur-sm shadow-md border-b border-gray-200 rounded-lg mb-6 p-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="hidden sm:flex w-12 h-12 bg-gradient-to-br from-emerald-700 to-emerald-500 rounded-full items-center justify-center shadow-md">
                <FileText className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl md:text-2xl font-bold bg-gradient-to-r from-emerald-700 to-emerald-500 bg-clip-text text-transparent">
                  HISTORIA CLÍNICA ODONTOLÓGICA
                </h1>
                <p className="text-xs sm:text-sm text-gray-600 font-medium">
                  EMPRESA PÚBLICA - EMPRESA MUNICIPAL MERCADO MAYORISTA AMBATO
                  (EP-EMA)
                </p>
                <p className="text-[10px] sm:text-xs text-gray-500">
                  MSP — Formulario MSP-014
                </p>
              </div>
            </div>

            <div className="w-full md:w-auto md:text-right grid grid-cols-2 gap-3">
              <div>
                <Label className="text-gray-700 font-medium">N°</Label>
                <Input
                  value={data.nro}
                  onChange={(e) =>
                    setData((p) => ({ ...p, nro: e.target.value }))
                  }
                  className="mt-1 w-full sm:w-40 md:w-28 border-gray-300 focus:border-emerald-500 text-center"
                />
              </div>
              <div>
                <Label className="text-gray-700 font-medium">N° Historia</Label>
                <Input
                  value={data.nHistoriaClinica}
                  onChange={(e) =>
                    setData((p) => ({ ...p, nHistoriaClinica: e.target.value }))
                  }
                  className="mt-1 w-full sm:w-40 md:w-28 border-gray-300 focus:border-emerald-500 text-center"
                />
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white/95 backdrop-blur-sm shadow-md border border-gray-200 rounded-lg">
            <div className="px-4 py-3 bg-gradient-to-r from-emerald-100 to-cyan-100 border-b border-gray-200 rounded-t-lg">
              <p className="text-emerald-800 font-semibold">
                0. DATOS GENERALES
              </p>
            </div>
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                <div className="space-y-1 md:col-span-2">
                  <Label>Establecimiento</Label>
                  <Input
                    value={data.establecimiento}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        establecimiento: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <Label>Nombre</Label>
                  <Input
                    value={data.nombre}
                    onChange={(e) =>
                      setData((p) => ({ ...p, nombre: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <Label>Apellido</Label>
                  <Input
                    value={data.apellido}
                    onChange={(e) =>
                      setData((p) => ({ ...p, apellido: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                <div className="space-y-1">
                  <Label>Sexo</Label>
                  <Select
                    value={data.sexo}
                    onValueChange={(v) =>
                      setData((p) => ({ ...p, sexo: v as any }))
                    }
                  >
                    <SelectTrigger className="border-gray-300 focus:border-emerald-500">
                      <SelectValue placeholder="Seleccione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="M">Masculino</SelectItem>
                      <SelectItem value="F">Femenino</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label>Número de hoja</Label>
                  <Input
                    value={data.numeroHoja}
                    onChange={(e) =>
                      setData((p) => ({ ...p, numeroHoja: e.target.value }))
                    }
                  />
                </div>

                <div className="space-y-1">
                  <Label>Grupo etario</Label>
                  <Select
                    value={data.edadGrupo}
                    onValueChange={(v) =>
                      setData((p) => ({ ...p, edadGrupo: v as EdadGrupo }))
                    }
                  >
                    <SelectTrigger className="border-gray-300 focus:border-emerald-500">
                      <SelectValue placeholder="Seleccione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LT1">&lt; DE 1 AÑO</SelectItem>
                      <SelectItem value="1A4">1 - 4 AÑOS</SelectItem>
                      <SelectItem value="5A9_PROG">
                        5 - 9 AÑOS (PROG.)
                      </SelectItem>
                      <SelectItem value="5A14_NOPROG">
                        5 - 14 AÑOS (NO PROG.)
                      </SelectItem>
                      <SelectItem value="10A14_PROG">
                        10 - 14 AÑOS (PROG.)
                      </SelectItem>
                      <SelectItem value="15A19">15 - 19 AÑOS</SelectItem>
                      <SelectItem value="GT20">&gt; DE 20 AÑOS</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label>Embarazo</Label>
                  <Select
                    value={data.embarazo ? "SI" : "NO"}
                    onValueChange={(v) =>
                      setData((p) => ({ ...p, embarazo: v === "SI" }))
                    }
                  >
                    <SelectTrigger className="border-gray-300 focus:border-emerald-500">
                      <SelectValue placeholder="Seleccione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NO">No</SelectItem>
                      <SelectItem value="SI">Sí</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-sm shadow-md border border-gray-200 rounded-lg">
            <div className="px-4 py-3 bg-gradient-to-r from-emerald-100 to-cyan-100 border-b">
              <p className="text-emerald-800 font-semibold">
                1. MOTIVO DE CONSULTA
              </p>
            </div>
            <div className="p-4">
              <Textarea
                value={data.motivoConsulta}
                onChange={(e) =>
                  setData((p) => ({ ...p, motivoConsulta: e.target.value }))
                }
                className="min-h-28"
              />
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-sm shadow-md border border-gray-200 rounded-lg">
            <div className="px-4 py-3 bg-gradient-to-r from-emerald-100 to-cyan-100 border-b">
              <p className="text-emerald-800 font-semibold">
                2. ENFERMEDAD O PROBLEMA ACTUAL
              </p>
            </div>
            <div className="p-4">
              <Textarea
                value={data.problemaActual}
                onChange={(e) =>
                  setData((p) => ({ ...p, problemaActual: e.target.value }))
                }
                className="min-h-40"
              />
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-sm shadow-md border border-gray-200 rounded-lg">
            <div className="px-4 py-3 bg-gradient-to-r from-emerald-100 to-cyan-100 border-b">
              <p className="text-emerald-800 font-semibold">
                3. ANTECEDENTES PERSONALES Y FAMILIARES
              </p>
            </div>
            <div className="p-4 grid grid-cols-2 md:grid-cols-5 lg:grid-cols-5 gap-3 text-sm">
              {[
                ["alergiaAntibiotico", "Alergia antibiótico"],
                ["alergiaAnestesia", "Alergia anestesia"],
                ["hemorragias", "Hemorragias"],
                ["vih", "VIH/SIDA"],
                ["tb", "Tuberculosis"],
                ["asma", "Asma"],
                ["diabetes", "Diabetes"],
                ["hta", "Hipertensión"],
                ["enfCardiaca", "Enf. cardiaca"],
                ["otro", "Otro"],
              ].map(([key, label]) => (
                <label key={key} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean((data.antecedentes as any)[key])}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        antecedentes: {
                          ...p.antecedentes,
                          [key]: e.target.checked,
                        },
                      }))
                    }
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-sm shadow-md border border-gray-200 rounded-lg">
            <div className="px-4 py-3 bg-gradient-to-r from-emerald-100 to-cyan-100 border-b">
              <p className="text-emerald-800 font-semibold">
                4. SIGNOS VITALES Y MEDICIONES
              </p>
            </div>
            <div className="p-4 space-y-6">
              {/* Grid de inputs de signos vitales */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {/* Tensión Arterial */}
                <div>
                  <Label className="text-sm font-medium">
                    Tensión arterial
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Normal: 90-129 / 60-79
                    </span>
                  </Label>
                  <Input
                    placeholder="120/80"
                    value={data.signos?.ta || ""}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        signos: { ...p.signos, ta: e.target.value },
                      }))
                    }
                    className={
                      analizarTensionArterial(data.signos?.ta)?.nivel ===
                        "crítico" ||
                      analizarTensionArterial(data.signos?.ta)?.nivel === "alto"
                        ? "border-red-400 focus:border-red-500"
                        : analizarTensionArterial(data.signos?.ta)?.nivel ===
                            "elevado"
                          ? "border-yellow-400 focus:border-yellow-500"
                          : ""
                    }
                  />
                </div>

                {/* Frecuencia Cardíaca */}
                <div>
                  <Label className="text-sm font-medium">
                    Frec. cardíaca (lpm)
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Adulto: 60-100
                    </span>
                  </Label>
                  <Input
                    placeholder="75"
                    value={data.signos?.fc || ""}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        signos: { ...p.signos, fc: e.target.value },
                      }))
                    }
                    className={
                      analizarFrecuenciaCardiaca(
                        data.signos?.fc,
                        data.edad?.toString(),
                      )?.nivel === "crítico" ||
                      analizarFrecuenciaCardiaca(
                        data.signos?.fc,
                        data.edad?.toString(),
                      )?.nivel === "alto" ||
                      analizarFrecuenciaCardiaca(
                        data.signos?.fc,
                        data.edad?.toString(),
                      )?.nivel === "bajo"
                        ? "border-red-400 focus:border-red-500"
                        : ""
                    }
                  />
                </div>

                {/* Frecuencia Respiratoria */}
                <div>
                  <Label className="text-sm font-medium">
                    Frec. respiratoria (rpm)
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Adulto: 12-20
                    </span>
                  </Label>
                  <Input
                    placeholder="16"
                    value={data.signos?.fr || ""}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        signos: { ...p.signos, fr: e.target.value },
                      }))
                    }
                    className={
                      analizarFrecuenciaRespiratoria(
                        data.signos?.fr,
                        data.edad?.toString(),
                      )?.nivel === "crítico" ||
                      analizarFrecuenciaRespiratoria(
                        data.signos?.fr,
                        data.edad?.toString(),
                      )?.nivel === "alto" ||
                      analizarFrecuenciaRespiratoria(
                        data.signos?.fr,
                        data.edad?.toString(),
                      )?.nivel === "bajo"
                        ? "border-red-400 focus:border-red-500"
                        : ""
                    }
                  />
                </div>

                {/* Temperatura Bucal */}
                <div>
                  <Label className="text-sm font-medium">
                    Temp. bucal (°C)
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Normal: 36.5-37.5
                    </span>
                  </Label>
                  <Input
                    placeholder="36.8"
                    value={data.signos?.tb || ""}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        signos: { ...p.signos, tb: e.target.value },
                      }))
                    }
                    className={
                      analizarTemperatura(data.signos?.tb, "bucal")?.nivel ===
                        "alto" ||
                      analizarTemperatura(data.signos?.tb, "bucal")?.nivel ===
                        "crítico"
                        ? "border-red-400 focus:border-red-500"
                        : analizarTemperatura(data.signos?.tb, "bucal")
                              ?.nivel === "elevado"
                          ? "border-yellow-400 focus:border-yellow-500"
                          : ""
                    }
                  />
                </div>

                {/* Temperatura Axilar */}
                <div>
                  <Label className="text-sm font-medium">
                    Temp. axilar (°C)
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Normal: 36.0-37.0
                    </span>
                  </Label>
                  <Input
                    placeholder="36.5"
                    value={data.signos?.tax || ""}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        signos: { ...p.signos, tax: e.target.value },
                      }))
                    }
                    className={
                      analizarTemperatura(data.signos?.tax, "axilar")?.nivel ===
                        "alto" ||
                      analizarTemperatura(data.signos?.tax, "axilar")?.nivel ===
                        "crítico"
                        ? "border-red-400 focus:border-red-500"
                        : analizarTemperatura(data.signos?.tax, "axilar")
                              ?.nivel === "elevado"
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
                    value={data.signos?.peso || ""}
                    onChange={(e) => {
                      const newPeso = e.target.value;
                      setData((p) => {
                        const imc = calcularYAnalizarIMC(
                          newPeso,
                          p.signos?.talla,
                        );
                        return {
                          ...p,
                          signos: {
                            ...p.signos,
                            peso: newPeso,
                            imc: imc?.valor || p.signos?.imc,
                          },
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
                    value={data.signos?.talla || ""}
                    onChange={(e) => {
                      const newTalla = e.target.value;
                      setData((p) => {
                        const imc = calcularYAnalizarIMC(
                          p.signos?.peso,
                          newTalla,
                        );
                        return {
                          ...p,
                          signos: {
                            ...p.signos,
                            talla: newTalla,
                            imc: imc?.valor || p.signos?.imc,
                          },
                        };
                      });
                    }}
                  />
                </div>

                {/* IMC (calculado automáticamente) */}
                <div>
                  <Label className="text-sm font-medium">
                    IMC (kg/m²)
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Normal: 18.5-24.9
                    </span>
                  </Label>
                  <Input
                    placeholder="Automático"
                    value={data.signos?.imc || ""}
                    readOnly
                    className={
                      calcularYAnalizarIMC(
                        data.signos?.peso,
                        data.signos?.talla,
                      )?.nivel === "anormal"
                        ? "bg-gray-100 border-orange-400"
                        : "bg-gray-100"
                    }
                  />
                </div>
              </div>

              {/* HALLAZGOS CLÍNICOS */}
              {(() => {
                const hallazgos = [];

                const taAnalisis = analizarTensionArterial(data.signos?.ta);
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
                    valor: `TA: ${data.signos?.ta} mmHg`,
                    critico: taAnalisis.nivel === "crítico",
                  });
                }

                const fcAnalisis = analizarFrecuenciaCardiaca(
                  data.signos?.fc,
                  data.edad?.toString(),
                );
                if (fcAnalisis && fcAnalisis.nivel !== "normal") {
                  let termino = "";
                  if (
                    fcAnalisis.nivel === "crítico" &&
                    parseInt(data.signos?.fc) > 100
                  )
                    termino = "Taquicardia severa";
                  else if (fcAnalisis.nivel === "alto") termino = "Taquicardia";
                  else if (
                    fcAnalisis.nivel === "crítico" &&
                    parseInt(data.signos?.fc) < 60
                  )
                    termino = "Bradicardia severa";
                  else if (fcAnalisis.nivel === "bajo") termino = "Bradicardia";
                  hallazgos.push({
                    termino,
                    valor: `FC: ${data.signos?.fc} lpm`,
                    critico: fcAnalisis.nivel === "crítico",
                  });
                }

                const frAnalisis = analizarFrecuenciaRespiratoria(
                  data.signos?.fr,
                  data.edad?.toString(),
                );
                if (frAnalisis && frAnalisis.nivel !== "normal") {
                  let termino = "";
                  if (
                    frAnalisis.nivel === "crítico" &&
                    parseInt(data.signos?.fr) > 20
                  )
                    termino = "Taquipnea severa";
                  else if (frAnalisis.nivel === "alto") termino = "Taquipnea";
                  else if (
                    frAnalisis.nivel === "crítico" &&
                    parseInt(data.signos?.fr) < 12
                  )
                    termino = "Bradipnea severa";
                  else if (frAnalisis.nivel === "bajo") termino = "Bradipnea";
                  hallazgos.push({
                    termino,
                    valor: `FR: ${data.signos?.fr} rpm`,
                    critico: frAnalisis.nivel === "crítico",
                  });
                }

                const tbAnalisis = analizarTemperatura(
                  data.signos?.tb,
                  "bucal",
                );
                if (tbAnalisis && tbAnalisis.nivel !== "normal") {
                  let termino = "";
                  if (
                    tbAnalisis.nivel === "crítico" &&
                    parseFloat(data.signos?.tb) >= 39
                  )
                    termino = "Fiebre alta";
                  else if (tbAnalisis.nivel === "alto") termino = "Fiebre";
                  else if (tbAnalisis.nivel === "elevado")
                    termino = "Febrícula";
                  else if (
                    tbAnalisis.nivel === "crítico" &&
                    parseFloat(data.signos?.tb) < 35
                  )
                    termino = "Hipotermia";
                  else if (tbAnalisis.nivel === "bajo")
                    termino = "Temperatura baja";
                  hallazgos.push({
                    termino,
                    valor: `T°: ${data.signos?.tb} °C`,
                    critico: tbAnalisis.nivel === "crítico",
                  });
                }

                const taxAnalisis = analizarTemperatura(
                  data.signos?.tax,
                  "axilar",
                );
                if (
                  taxAnalisis &&
                  taxAnalisis.nivel !== "normal" &&
                  !tbAnalisis
                ) {
                  let termino = "";
                  if (
                    taxAnalisis.nivel === "crítico" &&
                    parseFloat(data.signos?.tax) >= 39
                  )
                    termino = "Fiebre alta";
                  else if (taxAnalisis.nivel === "alto") termino = "Fiebre";
                  else if (taxAnalisis.nivel === "elevado")
                    termino = "Febrícula";
                  else if (
                    taxAnalisis.nivel === "crítico" &&
                    parseFloat(data.signos?.tax) < 35
                  )
                    termino = "Hipotermia";
                  else if (taxAnalisis.nivel === "bajo")
                    termino = "Temperatura baja";
                  hallazgos.push({
                    termino,
                    valor: `T°: ${data.signos?.tax} °C`,
                    critico: taxAnalisis.nivel === "crítico",
                  });
                }

                const imcAnalisis = calcularYAnalizarIMC(
                  data.signos?.peso,
                  data.signos?.talla,
                );
                if (imcAnalisis && imcAnalisis.nivel !== "normal") {
                  hallazgos.push({
                    termino: imcAnalisis.texto,
                    valor: `IMC: ${imcAnalisis.valor} kg/m²`,
                    critico: false,
                  });
                }

                if (hallazgos.length === 0) return null;

                return (
                  <div className="mt-4 border border-gray-300 rounded bg-white">
                    <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-300">
                      <h4 className="font-semibold text-gray-700 text-sm uppercase tracking-wide">
                        Hallazgos clínicos en signos vitales
                      </h4>
                    </div>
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

              {/* Select "No aplica" */}
              <div className="flex items-center gap-3 pt-2 border-t border-gray-200">
                <Label className="text-sm font-medium">
                  Signos vitales no aplican:
                </Label>
                <Select
                  value={data.signos?.noAplica ? "SI" : "NO"}
                  onValueChange={(v) =>
                    setData((p) => ({
                      ...p,
                      signos: { ...p.signos, noAplica: v === "SI" },
                    }))
                  }
                >
                  <SelectTrigger className="w-32 border-gray-300 focus:border-emerald-500">
                    <SelectValue placeholder="Seleccione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NO">No</SelectItem>
                    <SelectItem value="SI">Sí</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-sm shadow-md border border-gray-200 rounded-lg">
            <div className="px-4 py-3 bg-gradient-to-r from-emerald-100 to-cyan-100 border-b">
              <p className="text-emerald-800 font-semibold">
                5. EXAMEN DEL SISTEMA ESTOMATOGNÁTICO
              </p>
            </div>
            <div className="p-4 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {[
                ["labios", "Labios"],
                ["mejillas", "Mejillas"],
                ["maxSup", "Maxilar superior"],
                ["maxInf", "Maxilar inferior"],
                ["lengua", "Lengua"],
                ["paladar", "Paladar"],
                ["piso", "Piso"],
                ["carrillos", "Carrillos"],
                ["glandSalivales", "Glándulas salivales"],
                ["orofaringe", "Orofaringe"],
                ["atm", "A.T.M."],
                ["ganglios", "Ganglios"],
              ].map(([key, label]) => (
                <div key={key} className="space-y-1">
                  <Label>{label}</Label>
                  <Input
                    value={(data.examen as any)[key] || ""}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        examen: { ...p.examen, [key]: e.target.value },
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-sm shadow-md border border-gray-200 rounded-lg">
            <div className="px-4 py-3 bg-gradient-to-r from-emerald-100 to-cyan-100 border-b">
              <p className="text-emerald-800 font-semibold">6. ODONTOGRAMA</p>
            </div>
            <div className="p-4 space-y-4">
              <div className="flex flex-wrap gap-4 items-end">
                <div className="space-y-1">
                  <Label>Símbolo</Label>
                  <Select
                    value={symbolSel}
                    onValueChange={(v: OdontoSymbol) => setSymbolSel(v)}
                  >
                    <SelectTrigger className="w-60 border-gray-300 focus:border-emerald-500">
                      <SelectValue placeholder="Símbolo" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(ODO_SYMBOLS).map(([k, v]) => (
                        <SelectItem key={k} value={k}>
                          {v.desc} ({v.text})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label>Capa</Label>
                  <Select
                    value={layerSel}
                    onValueChange={(v: OdontoLayer) => setLayerSel(v)}
                  >
                    <SelectTrigger className="w-44 border-gray-300 focus:border-emerald-500">
                      <SelectValue placeholder="Capa" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PATOLOGIA">
                        Patología (Rojo)
                      </SelectItem>
                      <SelectItem value="TRATAMIENTO">
                        Tratamiento (Azul)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Selector de área solo visible para CARIES y RESTAURACION */}
                {(symbolSel === "CARIES" || symbolSel === "RESTAURACION") && (
                  <div className="space-y-1">
                    <Label>Área del diente</Label>
                    <Select
                      value={areaSel}
                      onValueChange={(v: ToothArea) => setAreaSel(v)}
                    >
                      <SelectTrigger className="w-44 border-gray-300 focus:border-emerald-500">
                        <SelectValue placeholder="Área" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="SUPERIOR">Superior</SelectItem>
                        <SelectItem value="INFERIOR">Inferior</SelectItem>
                        <SelectItem value="IZQUIERDA">Izquierda</SelectItem>
                        <SelectItem value="DERECHA">Derecha</SelectItem>
                        <SelectItem value="CENTRO">Centro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Selector de rango solo visible para PROTESIS_REMOV */}
                {symbolSel === "PROTESIS_REMOV" && (
                  <>
                    <div className="space-y-1">
                      <Label>Desde diente</Label>
                      <Input
                        type="number"
                        placeholder="Ej: 11"
                        value={rangeStart || ""}
                        onChange={(e) =>
                          setRangeStart(
                            e.target.value ? parseInt(e.target.value) : null,
                          )
                        }
                        className="w-32 border-gray-300 focus:border-emerald-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Hasta diente</Label>
                      <Input
                        type="number"
                        placeholder="Ej: 18"
                        value={rangeEnd || ""}
                        onChange={(e) =>
                          setRangeEnd(
                            e.target.value ? parseInt(e.target.value) : null,
                          )
                        }
                        className="w-32 border-gray-300 focus:border-emerald-500"
                      />
                    </div>
                  </>
                )}

                <Button
                  type="button"
                  onClick={addMarkToSelectedTooth}
                  disabled={
                    symbolSel !== "PROTESIS_REMOV" && !data.selectedToothNumber
                  }
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  Agregar marca
                </Button>
              </div>

              <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded-md border border-blue-200">
                <strong>Instrucciones:</strong>
                <ol className="mt-2 ml-4 space-y-1 list-decimal">
                  <li>
                    Haz clic en un diente del odontograma para seleccionarlo
                  </li>
                  <li>Selecciona el símbolo y capa</li>
                  {symbolSel === "CARIES" || symbolSel === "RESTAURACION" ? (
                    <li>
                      Para{" "}
                      <strong>
                        {symbolSel === "CARIES" ? "Caries" : "Restauración"}
                      </strong>
                      : selecciona el área específica del diente a pintar
                    </li>
                  ) : symbolSel === "PROTESIS_TOTAL" ? (
                    <li>
                      Para <strong>Prótesis Total</strong>: haz clic en un
                      diente y se marcará toda su fila automáticamente
                    </li>
                  ) : symbolSel === "PROTESIS_REMOV" ? (
                    <li>
                      Para <strong>Prótesis Removible</strong>: ingresa el rango
                      de dientes (desde - hasta) sin necesidad de hacer clic
                    </li>
                  ) : (
                    <li>
                      Para otros símbolos: se colocará en el centro del diente
                    </li>
                  )}
                  <li>Haz clic en "Agregar marca"</li>
                </ol>
                {data.selectedToothNumber && (
                  <p className="mt-2 text-emerald-700 font-semibold">
                    Diente seleccionado: {data.selectedToothNumber}
                  </p>
                )}
              </div>

              <div className="w-full rounded-lg border-2 border-gray-300 bg-white overflow-hidden">
                <div
                  className="relative w-full cursor-pointer hover:bg-gray-50"
                  onClick={handleOdontogramaClick}
                >
                  <img
                    ref={imgRef}
                    src="/Odontograma.png"
                    alt="Odontograma"
                    className="block w-full h-auto select-none rounded-lg"
                  />

                  {/* Renderizar las marcas en el canvas de manera visual */}
                  <svg
                    className="absolute inset-0 w-full h-full pointer-events-none"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                  >
                    {data.marcas.map((m) => {
                      const toothPos = TOOTH_POSITIONS[m.toothNumber];
                      if (!toothPos) return null;

                      // Color especial para prótesis fija (lila)
                      let color =
                        m.layer === "PATOLOGIA" ? "#d00000" : "#0a58ca";
                      if (m.symbol === "PROTESIS_FIJA") {
                        color = "#6b7280"; // Color gris para prótesis fija
                      }
                      const opacity = 0.7;

                      // Casos especiales que cubren todo el diente
                      if (m.symbol === "EXTRACCION") {
                        // X que cubre todo el diente (dos líneas diagonales)
                        const x1 = toothPos.x;
                        const y1 = toothPos.y;
                        const x2 = toothPos.x + toothPos.width;
                        const y2 = toothPos.y + toothPos.height;

                        return (
                          <g key={m.id}>
                            {/* Diagonal de izquierda superior a derecha inferior */}
                            <line
                              x1={x1}
                              y1={y1}
                              x2={x2}
                              y2={y2}
                              stroke={color}
                              strokeWidth="0.5"
                              opacity={opacity}
                            />
                            {/* Diagonal de derecha superior a izquierda inferior */}
                            <line
                              x1={x2}
                              y1={y1}
                              x2={x1}
                              y2={y2}
                              stroke={color}
                              strokeWidth="0.5"
                              opacity={opacity}
                            />
                          </g>
                        );
                      }

                      if (m.symbol === "RETOS_RADIC") {
                        // RR que cubre todo el diente
                        const cx = toothPos.x + toothPos.width / 2;
                        const cy = toothPos.y + toothPos.height / 2;

                        return (
                          <text
                            key={m.id}
                            x={cx}
                            y={cy}
                            fontSize="3.5"
                            fontWeight="900"
                            textAnchor="middle"
                            dominantBaseline="middle"
                            fill={color}
                            stroke="white"
                            strokeWidth="0.3"
                            paintOrder="stroke"
                          >
                            RR
                          </text>
                        );
                      }

                      if (m.symbol === "CORONA") {
                        // C que cubre todo el diente
                        const cx = toothPos.x + toothPos.width / 2;
                        const cy = toothPos.y + toothPos.height / 2;

                        return (
                          <text
                            key={m.id}
                            x={cx}
                            y={cy}
                            fontSize="4"
                            fontWeight="900"
                            textAnchor="middle"
                            dominantBaseline="middle"
                            fill={color}
                            stroke="white"
                            strokeWidth="0.3"
                            paintOrder="stroke"
                          >
                            C
                          </text>
                        );
                      }

                      if (m.symbol === "SELLANTE") {
                        // * que cubre todo el diente
                        const cx = toothPos.x + toothPos.width / 2;
                        const cy = toothPos.y + toothPos.height / 1.4;

                        return (
                          <text
                            key={m.id}
                            x={cx}
                            y={cy}
                            fontSize="8"
                            fontWeight="1200"
                            textAnchor="middle"
                            dominantBaseline="middle"
                            fill={color}
                            stroke="white"
                            strokeWidth="0.3"
                            paintOrder="stroke"
                          >
                            *
                          </text>
                        );
                      }

                      if (m.symbol === "AUSENTE") {
                        // A que cubre todo el diente
                        const cx = toothPos.x + toothPos.width / 2;
                        const cy = toothPos.y + toothPos.height / 2;

                        return (
                          <text
                            key={m.id}
                            x={cx}
                            y={cy}
                            fontSize="4"
                            fontWeight="900"
                            textAnchor="middle"
                            dominantBaseline="middle"
                            fill={color}
                            stroke="white"
                            strokeWidth="0.3"
                            paintOrder="stroke"
                          >
                            A
                          </text>
                        );
                      }

                      if (m.symbol === "ENDODONCIA") {
                        // I vertical desde arriba hasta la mitad
                        const cx = toothPos.x + toothPos.width / 2;
                        const topY = toothPos.y + toothPos.height * 0.15;
                        const bottomY = toothPos.y + toothPos.height * 0.55;

                        return (
                          <line
                            key={m.id}
                            x1={cx}
                            y1={topY}
                            x2={cx}
                            y2={bottomY}
                            stroke={color}
                            strokeWidth="0.5"
                            strokeLinecap="round"
                          />
                        );
                      }

                      if (m.symbol === "PROTESIS_FIJA") {
                        // Rectángulo lila que cubre todo el diente
                        return (
                          <rect
                            key={m.id}
                            x={toothPos.x}
                            y={toothPos.y}
                            width={toothPos.width}
                            height={toothPos.height}
                            fill={color}
                            opacity={opacity}
                          />
                        );
                      }

                      // Si es CARIES o RESTAURACION, pintar área; si no, mostrar texto
                      if (
                        m.symbol === "CARIES" ||
                        m.symbol === "RESTAURACION"
                      ) {
                        const insetFactor = 0.35;
                        const cx = toothPos.x + toothPos.width / 2;
                        const cy = toothPos.y + toothPos.height / 2;
                        const isTemporalTooth =
                          m.toothNumber >= 51 && m.toothNumber <= 85;

                        // Para dientes temporales, usar elipses ajustables
                        if (isTemporalTooth) {
                          switch (m.area) {
                            case "SUPERIOR":
                              // Elipse superior
                              return (
                                <ellipse
                                  key={m.id}
                                  cx={cx}
                                  cy={toothPos.y + toothPos.height * 0.15} // Posición Y - AJUSTAR AQUÍ
                                  rx={toothPos.width * 0.32} // Radio X - AJUSTAR AQUÍ
                                  ry={toothPos.height * 0.15} // Radio Y - AJUSTAR AQUÍ
                                  fill={color}
                                  opacity={opacity}
                                />
                              );

                            case "INFERIOR":
                              // Elipse inferior
                              return (
                                <ellipse
                                  key={m.id}
                                  cx={cx}
                                  cy={toothPos.y + toothPos.height * 0.8} // Posición Y - AJUSTAR AQUÍ
                                  rx={toothPos.width * 0.32} // Radio X - AJUSTAR AQUÍ
                                  ry={toothPos.height * 0.15} // Radio Y - AJUSTAR AQUÍ
                                  fill={color}
                                  opacity={opacity}
                                />
                              );

                            case "IZQUIERDA":
                              // Elipse izquierda
                              return (
                                <ellipse
                                  key={m.id}
                                  cx={toothPos.x + toothPos.width * 0.17} // Posición X - AJUSTAR AQUÍ
                                  cy={cy}
                                  rx={toothPos.width * 0.17} // Radio X - AJUSTAR AQUÍ
                                  ry={toothPos.height * 0.3} // Radio Y - AJUSTAR AQUÍ
                                  fill={color}
                                  opacity={opacity}
                                />
                              );

                            case "DERECHA":
                              // Elipse derecha
                              return (
                                <ellipse
                                  key={m.id}
                                  cx={toothPos.x + toothPos.width * 0.8} // Posición X - AJUSTAR AQUÍ
                                  cy={cy}
                                  rx={toothPos.width * 0.17} // Radio X - AJUSTAR AQUÍ
                                  ry={toothPos.height * 0.3} // Radio Y - AJUSTAR AQUÍ
                                  fill={color}
                                  opacity={opacity}
                                />
                              );

                            case "CENTRO":
                              const radius =
                                Math.min(toothPos.width, toothPos.height) *
                                0.25;
                              return (
                                <rect
                                  key={m.id}
                                  x={toothPos.x + toothPos.width * 0.35}
                                  y={toothPos.y + toothPos.height * 0.3}
                                  width={toothPos.width * 0.3}
                                  height={toothPos.height * 0.3}
                                  fill={color}
                                  opacity={opacity}
                                />
                              );
                          }
                        } else {
                          // Para dientes permanentes, usar trapecios
                          let points = "";
                          switch (m.area) {
                            case "SUPERIOR":
                              points = `${toothPos.x},${toothPos.y} ${
                                toothPos.x + toothPos.width
                              },${toothPos.y} ${
                                toothPos.x + toothPos.width * (1 - insetFactor)
                              },${toothPos.y + toothPos.height * insetFactor} ${
                                toothPos.x + toothPos.width * insetFactor
                              },${toothPos.y + toothPos.height * insetFactor}`;
                              break;
                            case "INFERIOR":
                              points = `${toothPos.x},${
                                toothPos.y + toothPos.height
                              } ${toothPos.x + toothPos.width},${
                                toothPos.y + toothPos.height
                              } ${
                                toothPos.x + toothPos.width * (1 - insetFactor)
                              },${
                                toothPos.y + toothPos.height * (1 - insetFactor)
                              } ${toothPos.x + toothPos.width * insetFactor},${
                                toothPos.y + toothPos.height * (1 - insetFactor)
                              }`;
                              break;
                            case "IZQUIERDA":
                              points = `${toothPos.x},${toothPos.y} ${
                                toothPos.x
                              },${toothPos.y + toothPos.height} ${
                                toothPos.x + toothPos.width * insetFactor
                              },${
                                toothPos.y + toothPos.height * (1 - insetFactor)
                              } ${toothPos.x + toothPos.width * insetFactor},${
                                toothPos.y + toothPos.height * insetFactor
                              }`;
                              break;
                            case "DERECHA":
                              points = `${toothPos.x + toothPos.width},${
                                toothPos.y
                              } ${toothPos.x + toothPos.width},${
                                toothPos.y + toothPos.height
                              } ${
                                toothPos.x + toothPos.width * (1 - insetFactor)
                              },${
                                toothPos.y + toothPos.height * (1 - insetFactor)
                              } ${
                                toothPos.x + toothPos.width * (1 - insetFactor)
                              },${toothPos.y + toothPos.height * insetFactor}`;
                              break;
                            case "CENTRO":
                              return (
                                <rect
                                  key={m.id}
                                  x={toothPos.x + toothPos.width * 0.35}
                                  y={toothPos.y + toothPos.height * 0.35}
                                  width={toothPos.width * 0.3}
                                  height={toothPos.height * 0.3}
                                  fill={color}
                                  opacity={opacity}
                                />
                              );
                          }

                          return (
                            <polygon
                              key={m.id}
                              points={points}
                              fill={color}
                              opacity={opacity}
                              stroke={color}
                              strokeWidth="0.1"
                            />
                          );
                        }
                      } else {
                        // Para PROTESIS_REMOV y PROTESIS_TOTAL, no renderizar nada (se renderizan en grupo)
                        if (
                          m.symbol === "PROTESIS_REMOV" ||
                          m.symbol === "PROTESIS_TOTAL"
                        ) {
                          return null;
                        }

                        // Para otros símbolos, mostrar texto en el centro del diente
                        const cx = toothPos.x + toothPos.width / 2;
                        const cy = toothPos.y + toothPos.height / 2;

                        return (
                          <text
                            key={m.id}
                            x={cx}
                            y={cy}
                            fontSize="2"
                            fontWeight="700"
                            textAnchor="middle"
                            dominantBaseline="middle"
                            fill={color}
                            stroke="white"
                            strokeWidth="0.2"
                            paintOrder="stroke"
                          >
                            {ODO_SYMBOLS[m.symbol].text}
                          </text>
                        );
                      }
                    })}

                    {/* Renderizar prótesis removibles con paréntesis y línea */}
                    {(() => {
                      // Agrupar marcas de PROTESIS_REMOV por capa
                      const protesisRemovGroups: {
                        [key: string]: OdontoMark[];
                      } = {};

                      data.marcas.forEach((m) => {
                        if (m.symbol === "PROTESIS_REMOV") {
                          const key = m.layer; // Agrupar por capa
                          if (!protesisRemovGroups[key]) {
                            protesisRemovGroups[key] = [];
                          }
                          protesisRemovGroups[key].push(m);
                        }
                      });

                      // Renderizar cada grupo
                      return Object.entries(protesisRemovGroups).map(
                        ([layer, marks]) => {
                          if (marks.length === 0) return null;

                          // Ordenar por número de diente
                          const sortedMarks = [...marks].sort(
                            (a, b) => a.toothNumber - b.toothNumber,
                          );

                          // Encontrar grupos contiguos
                          const groups: OdontoMark[][] = [];
                          let currentGroup: OdontoMark[] = [sortedMarks[0]];

                          for (let i = 1; i < sortedMarks.length; i++) {
                            const prev = sortedMarks[i - 1];
                            const curr = sortedMarks[i];

                            // Verificar si están en la misma fila y son contiguos
                            const prevRow = getToothRow(prev.toothNumber);
                            const currRow = getToothRow(curr.toothNumber);
                            const sameRow =
                              prevRow.length > 0 &&
                              prevRow.includes(curr.toothNumber);

                            if (
                              sameRow &&
                              Math.abs(curr.toothNumber - prev.toothNumber) <= 1
                            ) {
                              currentGroup.push(curr);
                            } else {
                              groups.push(currentGroup);
                              currentGroup = [curr];
                            }
                          }
                          groups.push(currentGroup);

                          // Renderizar cada grupo contiguo
                          return groups.map((group, groupIdx) => {
                            if (group.length === 0) return null;

                            const firstTooth = group[0].toothNumber;
                            const lastTooth =
                              group[group.length - 1].toothNumber;

                            const firstPos = TOOTH_POSITIONS[firstTooth];
                            const lastPos = TOOTH_POSITIONS[lastTooth];

                            if (!firstPos || !lastPos) return null;

                            const color =
                              layer === "PATOLOGIA" ? "#d00000" : "#0a58ca";

                            // Calcular posiciones
                            const y = firstPos.y + firstPos.height / 2;
                            const leftX = firstPos.x + firstPos.width / 2;
                            const rightX = lastPos.x + lastPos.width / 2;

                            return (
                              <g key={`protesis-remov-${layer}-${groupIdx}`}>
                                {/* Paréntesis izquierdo */}
                                <text
                                  x={rightX}
                                  y={y}
                                  fontSize="6"
                                  fontWeight="900"
                                  textAnchor="middle"
                                  dominantBaseline="middle"
                                  fill={color}
                                  stroke="white"
                                  strokeWidth="0.3"
                                  paintOrder="stroke"
                                >
                                  (
                                </text>

                                {/* Línea horizontal */}
                                <line
                                  x1={leftX + 1}
                                  y1={y}
                                  x2={rightX - 1}
                                  y2={y}
                                  stroke={color}
                                  strokeWidth="0.6"
                                  opacity={0.8}
                                />

                                {/* Paréntesis derecho */}
                                <text
                                  x={leftX}
                                  y={y}
                                  fontSize="6"
                                  fontWeight="900"
                                  textAnchor="middle"
                                  dominantBaseline="middle"
                                  fill={color}
                                  stroke="white"
                                  strokeWidth="0.3"
                                  paintOrder="stroke"
                                >
                                  )
                                </text>
                              </g>
                            );
                          });
                        },
                      );
                    })()}

                    {/* Renderizar prótesis total con cuadrado que encierra la fila */}
                    {(() => {
                      // Agrupar marcas de PROTESIS_TOTAL por capa y fila
                      const protesisTotalGroups: {
                        [key: string]: OdontoMark[];
                      } = {};

                      data.marcas.forEach((m) => {
                        if (m.symbol === "PROTESIS_TOTAL") {
                          // Obtener la fila del diente
                          const row = getToothRow(m.toothNumber);
                          if (row.length > 0) {
                            // Usar la fila y capa como clave única
                            const rowKey = row.sort((a, b) => a - b).join("-");
                            const key = `${m.layer}-${rowKey}`;

                            if (!protesisTotalGroups[key]) {
                              protesisTotalGroups[key] = [];
                            }
                            protesisTotalGroups[key].push(m);
                          }
                        }
                      });

                      // Renderizar cada grupo (cada fila completa)
                      return Object.entries(protesisTotalGroups).map(
                        ([key, marks]) => {
                          if (marks.length === 0) return null;

                          // Obtener la fila de dientes
                          const firstMark = marks[0];
                          const row = getToothRow(firstMark.toothNumber);
                          if (row.length === 0) return null;

                          // Encontrar los límites de la fila
                          const positions = row
                            .map((t) => TOOTH_POSITIONS[t])
                            .filter((p) => p);
                          if (positions.length === 0) return null;

                          const minX = Math.min(...positions.map((p) => p.x));
                          const maxX = Math.max(
                            ...positions.map((p) => p.x + p.width),
                          );
                          const minY = Math.min(...positions.map((p) => p.y));
                          const maxY = Math.max(
                            ...positions.map((p) => p.y + p.height),
                          );

                          const color =
                            firstMark.layer === "PATOLOGIA"
                              ? "#d00000"
                              : "#0a58ca";

                          // Calcular la posición Y en el centro de los dientes
                          const centerY = minY + (maxY - minY) / 2;

                          return (
                            <line
                              key={`protesis-total-${key}`}
                              x1={minX}
                              y1={centerY}
                              x2={maxX}
                              y2={centerY}
                              stroke={color}
                              strokeWidth="0.6"
                              opacity={0.9}
                            />
                          );
                        },
                      );
                    })()}
                  </svg>

                  {/* Highlight del diente seleccionado */}
                  {data.selectedToothNumber &&
                    TOOTH_POSITIONS[data.selectedToothNumber] && (
                      <svg
                        className="absolute inset-0 w-full h-full pointer-events-none"
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                      >
                        <rect
                          x={TOOTH_POSITIONS[data.selectedToothNumber].x}
                          y={TOOTH_POSITIONS[data.selectedToothNumber].y}
                          width={
                            TOOTH_POSITIONS[data.selectedToothNumber].width
                          }
                          height={
                            TOOTH_POSITIONS[data.selectedToothNumber].height
                          }
                          fill="none"
                          stroke="#10b981"
                          strokeWidth="0.5"
                          strokeDasharray="1,1"
                        />
                      </svg>
                    )}
                </div>
              </div>

              <div className="border border-gray-200 rounded-md p-3">
                <p className="text-sm font-medium text-gray-700 mb-2">
                  Marcas colocadas ({data.marcas.length})
                </p>
                {data.marcas.length === 0 ? (
                  <p className="text-sm text-gray-500">Aún no hay marcas.</p>
                ) : (
                  <ul className="space-y-1 text-sm max-h-40 overflow-y-auto">
                    {data.marcas.map((m, i) => (
                      <li
                        key={m.id}
                        className="flex items-center justify-between bg-gray-50 p-2 rounded"
                      >
                        <span>
                          {i + 1}. Diente <b>{m.toothNumber}</b>
                          {(m.symbol === "CARIES" ||
                            m.symbol === "RESTAURACION") &&
                            ` - ${m.area}`}{" "}
                          - <b>{ODO_SYMBOLS[m.symbol].desc}</b> -{" "}
                          {m.layer === "PATOLOGIA"
                            ? "Patología"
                            : "Tratamiento"}
                        </span>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => removeMark(m.id)}
                          className="text-xs"
                        >
                          Eliminar
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-sm shadow-md border border-gray-200 rounded-lg">
            <div className="px-4 py-3 bg-gradient-to-r from-emerald-100 to-cyan-100 border-b">
              <p className="text-emerald-800 font-semibold">
                7. INDICADORES DE SALUD BUCAL
              </p>
            </div>

            <div className="p-4 space-y-6">
              <div>
                <p className="font-medium text-gray-800 mb-2">
                  Higiene Oral Simplificada (IHOS)
                </p>

                <div className="grid grid-cols-12 gap-2 text-sm font-semibold">
                  <div className="col-span-3 text-center">PIEZAS</div>
                  <div className="col-span-3 text-center">
                    PLACA
                    <div className="text-xs font-normal">0-1-2-3-9</div>
                  </div>
                  <div className="col-span-3 text-center">
                    CÁLCULO
                    <div className="text-xs font-normal">0-1-2-3</div>
                  </div>
                  <div className="col-span-3 text-center">
                    GINGIVITIS
                    <div className="text-xs font-normal">0-1</div>
                  </div>
                </div>

                <div className="mt-1 space-y-1">
                  {data.indicadores.ihos.map((fila, i) => (
                    <div
                      key={i}
                      className="grid grid-cols-12 gap-2 text-sm items-center"
                    >
                      <div className="col-span-3 grid grid-cols-3 gap-2">
                        {fila.piezas.map((pz, idx) => (
                          <div
                            key={idx}
                            className="border rounded px-2 py-2 text-center bg-white"
                          >
                            {pz}
                          </div>
                        ))}
                      </div>

                      <div className="col-span-3">
                        <Input
                          inputMode="numeric"
                          placeholder="0|1|2|3|9"
                          value={fila.placa as any}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, "");
                            setData((p) => {
                              const ihos = [...p.indicadores.ihos];
                              ihos[i] = { ...ihos[i], placa: val };
                              return {
                                ...p,
                                indicadores: { ...p.indicadores, ihos },
                              };
                            });
                          }}
                        />
                      </div>

                      <div className="col-span-3">
                        <Input
                          inputMode="numeric"
                          placeholder="0|1|2|3"
                          value={fila.calculo as any}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, "");
                            setData((p) => {
                              const ihos = [...p.indicadores.ihos];
                              ihos[i] = { ...ihos[i], calculo: val };
                              return {
                                ...p,
                                indicadores: { ...p.indicadores, ihos },
                              };
                            });
                          }}
                        />
                      </div>

                      <div className="col-span-3">
                        <Input
                          inputMode="numeric"
                          placeholder="0|1"
                          value={fila.gingivitis as any}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, "");
                            setData((p) => {
                              const ihos = [...p.indicadores.ihos];
                              ihos[i] = { ...ihos[i], gingivitis: val };
                              return {
                                ...p,
                                indicadores: { ...p.indicadores, ihos },
                              };
                            });
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {(() => {
                  const toNum = (v: number | "") => (v === "" ? 0 : Number(v));
                  const totals = data.indicadores.ihos.reduce(
                    (acc, f) => ({
                      placa: acc.placa + toNum(f.placa),
                      calculo: acc.calculo + toNum(f.calculo),
                      gingivitis: acc.gingivitis + toNum(f.gingivitis),
                    }),
                    { placa: 0, calculo: 0, gingivitis: 0 },
                  );

                  return (
                    <div className="grid grid-cols-12 gap-2 mt-2 items-center">
                      <div className="col-span-3 font-semibold text-center">
                        TOTALES
                      </div>
                      <div className="col-span-3">
                        <Input
                          readOnly
                          value={totals.placa}
                          className="bg-gray-50"
                        />
                      </div>
                      <div className="col-span-3">
                        <Input
                          readOnly
                          value={totals.calculo}
                          className="bg-gray-50"
                        />
                      </div>
                      <div className="col-span-3">
                        <Input
                          readOnly
                          value={totals.gingivitis}
                          className="bg-gray-50"
                        />
                      </div>
                    </div>
                  );
                })()}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>Enfermedad periodontal</Label>
                  <Select
                    value={data.indicadores.periodontal}
                    onValueChange={(v: Severidad) =>
                      setData((p) => ({
                        ...p,
                        indicadores: { ...p.indicadores, periodontal: v },
                      }))
                    }
                  >
                    <SelectTrigger className="border-gray-300 focus:border-emerald-500 mt-1">
                      <SelectValue placeholder="Seleccione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LEVE">Leve</SelectItem>
                      <SelectItem value="MODERADA">Moderada</SelectItem>
                      <SelectItem value="SEVERA">Severa</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Mal oclusión (Angle)</Label>
                  <Select
                    value={data.indicadores.malOclusion}
                    onValueChange={(v: Angle) =>
                      setData((p) => ({
                        ...p,
                        indicadores: { ...p.indicadores, malOclusion: v },
                      }))
                    }
                  >
                    <SelectTrigger className="border-gray-300 focus:border-emerald-500 mt-1">
                      <SelectValue placeholder="Seleccione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="I">Angle I</SelectItem>
                      <SelectItem value="II">Angle II</SelectItem>
                      <SelectItem value="III">Angle III</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Fluorosis</Label>
                  <Select
                    value={data.indicadores.fluorosis}
                    onValueChange={(v: Severidad) =>
                      setData((p) => ({
                        ...p,
                        indicadores: { ...p.indicadores, fluorosis: v },
                      }))
                    }
                  >
                    <SelectTrigger className="border-gray-300 focus:border-emerald-500 mt-1">
                      <SelectValue placeholder="Seleccione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LEVE">Leve</SelectItem>
                      <SelectItem value="MODERADA">Moderada</SelectItem>
                      <SelectItem value="SEVERA">Severa</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <p className="font-medium text-gray-800 mb-2">Caries</p>

                <div className="grid grid-cols-10 md:grid-cols-12 gap-2">
                  <div className="col-span-10 md:col-span-6 border rounded p-3">
                    <p className="text-sm font-semibold mb-2">
                      CPO-D (permanente)
                    </p>
                    <div className="grid grid-cols-5 gap-2">
                      {(["C", "P", "O"] as const).map((k) => (
                        <div key={k}>
                          <Label>{k}</Label>
                          <Input
                            placeholder=""
                            value={data.indicadores.CPOD[k] as any}
                            onChange={(e) =>
                              setData((p) => ({
                                ...p,
                                indicadores: {
                                  ...p.indicadores,
                                  CPOD: {
                                    ...p.indicadores.CPOD,
                                    [k]: e.target.value,
                                  },
                                },
                              }))
                            }
                          />
                        </div>
                      ))}

                      <div>
                        <Label>TOTAL</Label>
                        <Input
                          placeholder=""
                          value={data.indicadores.CPOD.TOTAL as any}
                          onChange={(e) =>
                            setData((p) => ({
                              ...p,
                              indicadores: {
                                ...p.indicadores,
                                CPOD: {
                                  ...p.indicadores.CPOD,
                                  TOTAL: e.target.value,
                                },
                              },
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>

                  <div className="col-span-10 md:col-span-6 border rounded p-3">
                    <p className="text-sm font-semibold mb-2">
                      ceo-d (temporal)
                    </p>
                    <div className="grid grid-cols-5 gap-2">
                      {(["c", "e", "o"] as const).map((k) => (
                        <div key={k}>
                          <Label>{k}</Label>
                          <Input
                            placeholder=""
                            value={data.indicadores.ceod[k] as any}
                            onChange={(e) =>
                              setData((p) => ({
                                ...p,
                                indicadores: {
                                  ...p.indicadores,
                                  ceod: {
                                    ...p.indicadores.ceod,
                                    [k]: e.target.value,
                                  },
                                },
                              }))
                            }
                          />
                        </div>
                      ))}

                      <div>
                        <Label>TOTAL</Label>
                        <Input
                          placeholder=""
                          value={data.indicadores.ceod.TOTAL as any}
                          onChange={(e) =>
                            setData((p) => ({
                              ...p,
                              indicadores: {
                                ...p.indicadores,
                                ceod: {
                                  ...p.indicadores.ceod,
                                  TOTAL: e.target.value,
                                },
                              },
                            }))
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-sm shadow-md border border-gray-200 rounded-lg">
            <div className="px-4 py-3 bg-gradient-to-r from-emerald-100 to-cyan-100 border-b">
              <p className="text-emerald-800 font-semibold">
                9. PLANES DIAGNÓSTICO
              </p>
            </div>
            <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              {[
                ["biometria", "Biometría"],
                ["quimica", "Química sanguínea"],
                ["rayos", "Rayos X"],
                ["otro", "Otro"],
              ].map(([key, label]) => (
                <label key={key} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean((data.planDiag as any)[key])}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        planDiag: { ...p.planDiag, [key]: e.target.checked },
                      }))
                    }
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-sm shadow-md border border-gray-200 rounded-lg">
            <div className="px-4 py-3 bg-gradient-to-r from-emerald-100 to-cyan-100 border-b">
              <p className="text-emerald-800 font-semibold">10. DIAGNÓSTICO</p>
            </div>
            <div className="p-4 space-y-3">
              {/* ========================================== */}
              {/* ✅ AGREGAR ESTOS HEADERS AQUÍ (NUEVO) */}
              {/* ========================================== */}
              <div className="grid grid-cols-12 gap-2 bg-green-50 border border-gray-200 rounded-md p-3 font-semibold text-sm text-gray-700">
                <div className="col-span-7">DIAGNÓSTICO</div>
                <div className="col-span-2 text-center">CIE-10</div>
                <div className="col-span-1 text-center">PRE</div>
                <div className="col-span-1 text-center">DEF</div>
                <div className="col-span-1 text-center">FOM</div>
              </div>
              {/* ========================================== */}
              {/* FIN DE HEADERS */}
              {/* ========================================== */}

              {[0, 1, 2, 3].map((i) => (
                <ICD10OdontologyDiagnosisRow
                  key={i}
                  diagnosisValue={data.diagnosticos[i]?.texto || ""}
                  codeValue={data.diagnosticos[i]?.cie || ""}
                  preValue={data.diagnosticos[i]?.PRE || ""}
                  defValue={data.diagnosticos[i]?.DEF || ""}
                  fomValue={data.diagnosticos[i]?.FOM || ""}
                  onDiagnosisChange={(val) =>
                    setData((p) => {
                      const arr = [...(p.diagnosticos || [])];
                      arr[i] = {
                        ...(arr[i] || { texto: "" }),
                        texto: val,
                      };
                      return { ...p, diagnosticos: arr };
                    })
                  }
                  onCodeChange={(val) =>
                    setData((p) => {
                      const arr = [...(p.diagnosticos || [])];
                      arr[i] = { ...(arr[i] || {}), cie: val };
                      return { ...p, diagnosticos: arr };
                    })
                  }
                  onPreChange={(val) =>
                    setData((p) => {
                      const arr = [...(p.diagnosticos || [])];
                      arr[i] = { ...(arr[i] || {}), PRE: val };
                      return { ...p, diagnosticos: arr };
                    })
                  }
                  onDefChange={(val) =>
                    setData((p) => {
                      const arr = [...(p.diagnosticos || [])];
                      arr[i] = { ...(arr[i] || {}), DEF: val };
                      return { ...p, diagnosticos: arr };
                    })
                  }
                  onFomChange={(val) =>
                    setData((p) => {
                      const arr = [...(p.diagnosticos || [])];
                      arr[i] = { ...(arr[i] || {}), FOM: val };
                      return { ...p, diagnosticos: arr };
                    })
                  }
                  diagnosisPlaceholder={`${i + 1}. Diagnóstico`}
                />
              ))}
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-sm shadow-md border border-gray-200 rounded-lg">
            <div className="px-4 py-3 bg-gradient-to-r from-emerald-100 to-cyan-100 border-b">
              <p className="text-emerald-800 font-semibold">
                11. PLAN DE TRATAMIENTO
              </p>
            </div>

            <div className="p-4 space-y-4">
              {[0, 1, 2, 3].map((i) => {
                const row = data.tratamientos[i] || {};
                return (
                  <div key={i} className="grid grid-cols-12 gap-2 items-center">
                    <div className="col-span-6">
                      <Input
                        placeholder={`${i + 1}. Medicamento genérico`}
                        value={row.medic || ""}
                        onChange={(e) =>
                          setData((p) => {
                            const arr = [...(p.tratamientos || [])];
                            arr[i] = {
                              ...(arr[i] || {}),
                              medic: e.target.value,
                            };
                            return { ...p, tratamientos: arr };
                          })
                        }
                      />
                    </div>
                    <div className="col-span-1">
                      <Input
                        placeholder="Concen."
                        value={row.conc || ""}
                        onChange={(e) =>
                          setData((p) => {
                            const arr = [...(p.tratamientos || [])];
                            arr[i] = {
                              ...(arr[i] || {}),
                              conc: e.target.value,
                            };
                            return { ...p, tratamientos: arr };
                          })
                        }
                      />
                    </div>
                    <div className="col-span-1">
                      <Input
                        placeholder="Presen."
                        value={row.pres || ""}
                        onChange={(e) =>
                          setData((p) => {
                            const arr = [...(p.tratamientos || [])];
                            arr[i] = {
                              ...(arr[i] || {}),
                              pres: e.target.value,
                            };
                            return { ...p, tratamientos: arr };
                          })
                        }
                      />
                    </div>
                    <div className="col-span-1">
                      <Input
                        placeholder="Vía"
                        value={row.via || ""}
                        onChange={(e) =>
                          setData((p) => {
                            const arr = [...(p.tratamientos || [])];
                            arr[i] = { ...(arr[i] || {}), via: e.target.value };
                            return { ...p, tratamientos: arr };
                          })
                        }
                      />
                    </div>
                    <div className="col-span-1">
                      <Input
                        placeholder="Dosis"
                        value={row.dosis || ""}
                        onChange={(e) =>
                          setData((p) => {
                            const arr = [...(p.tratamientos || [])];
                            arr[i] = {
                              ...(arr[i] || {}),
                              dosis: e.target.value,
                            };
                            return { ...p, tratamientos: arr };
                          })
                        }
                      />
                    </div>
                    <div className="col-span-1">
                      <Input
                        placeholder="Frecu."
                        value={row.frec || ""}
                        onChange={(e) =>
                          setData((p) => {
                            const arr = [...(p.tratamientos || [])];
                            arr[i] = {
                              ...(arr[i] || {}),
                              frec: e.target.value,
                            };
                            return { ...p, tratamientos: arr };
                          })
                        }
                      />
                    </div>
                    <div className="col-span-1">
                      <Input
                        placeholder="Días"
                        value={row.dias || ""}
                        onChange={(e) =>
                          setData((p) => {
                            const arr = [...(p.tratamientos || [])];
                            arr[i] = {
                              ...(arr[i] || {}),
                              dias: e.target.value,
                            };
                            return { ...p, tratamientos: arr };
                          })
                        }
                      />
                    </div>
                  </div>
                );
              })}

              <div className="h-px bg-gray-200 my-2" />

              <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-center">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={!!data.planTto?.interConsulta}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        planTto: {
                          ...p.planTto,
                          interConsulta: e.target.checked,
                        },
                      }))
                    }
                  />
                  <span className="text-sm">Interconsulta.</span>
                </label>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={!!data.planTto?.interTopicFluor}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        planTto: {
                          ...p.planTto,
                          interTopicFluor: e.target.checked,
                        },
                      }))
                    }
                  />
                  <span className="text-sm">(Tóp. flúor)</span>
                </label>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={!!data.planTto?.procedimiento}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        planTto: {
                          ...p.planTto,
                          procedimiento: e.target.checked,
                        },
                      }))
                    }
                  />
                  <span className="text-sm">Procedimiento</span>
                </label>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={!!data.planTto?.procedSellantes}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        planTto: {
                          ...p.planTto,
                          procedSellantes: e.target.checked,
                        },
                      }))
                    }
                  />
                  <span className="text-sm">Sellantes</span>
                </label>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={!!data.planTto?.internacion}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        planTto: {
                          ...p.planTto,
                          internacion: e.target.checked,
                        },
                      }))
                    }
                  />
                  <span className="text-sm">Internación</span>
                </label>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={!!data.planTto?.internReferencia}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        planTto: {
                          ...p.planTto,
                          internReferencia: e.target.checked,
                        },
                      }))
                    }
                  />
                  <span className="text-sm">Referencia</span>
                </label>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={!!data.planTto?.consExt}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        planTto: { ...p.planTto, consExt: e.target.checked },
                      }))
                    }
                  />
                  <span className="text-sm">Cons. Ext.</span>
                </label>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={!!data.planTto?.consExtServicio}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        planTto: {
                          ...p.planTto,
                          consExtServicio: e.target.checked,
                        },
                      }))
                    }
                  />
                  <span className="text-sm">(Servicio)</span>
                </label>

                <div className="md:col-span-1">
                  <Label>Días incap.</Label>
                  <Input
                    value={data.planTto?.diasIncap || ""}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        planTto: { ...p.planTto, diasIncap: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-sm shadow-md border border-gray-200 rounded-lg">
            <div className="px-4 py-3 bg-gradient-to-r from-emerald-100 to-cyan-100 border-b">
              <p className="text-emerald-800 font-semibold">
                12. PRÓXIMA SESIÓN Y NOTAS
              </p>
            </div>
            <div className="p-4 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <Label>Fecha próxima sesión</Label>
                  <Input
                    type="date"
                    value={data.fechaProxSesion || ""}
                    onChange={(e) =>
                      setData((p) => ({
                        ...p,
                        fechaProxSesion: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <Label>Odontólogo</Label>
                  <Input
                    value={data.odontologo || ""}
                    onChange={(e) =>
                      setData((p) => ({ ...p, odontologo: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label>Código</Label>
                  <Input
                    value={data.codigo || ""}
                    onChange={(e) =>
                      setData((p) => ({ ...p, codigo: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div className="md:col-span-3 space-y-1">
                  <Label>Notas de evolución</Label>
                  <Textarea
                    value={data.notasEvolucion || ""}
                    onChange={(e) =>
                      setData((p) => ({ ...p, notasEvolucion: e.target.value }))
                    }
                    className="min-h-28"
                  />
                </div>
                <div className="space-y-1">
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
              className="bg-emerald-700 hover:bg-emerald-600 text-white px-6 py-3 shadow-md disabled:opacity-60 w-full md:w-auto"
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
