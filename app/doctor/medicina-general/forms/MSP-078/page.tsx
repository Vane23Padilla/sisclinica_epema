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
import { useSearchParams, useParams } from "next/navigation";
import { usePatients } from "@/src/presentation/hooks/usePatients";
import { useAuth } from "@/src/presentation/hooks/useAuth";
import { toast } from "sonner";
import { useCompleteForms } from "@/src/presentation/hooks/useCompleteForms";
import { Toaster } from "@/components/ui/sonner";
import { useRouter } from "@/node_modules/next/router";
import { useRouter as Rout } from "next/navigation";
import { MSP078DiagnosticRow } from "@/components/MSP078DiagnosticRow";

const CELL = {
  formularioN: "H1",

  institucionSistema: "A4",
  codigoCIIU: "I4",
  establecimientoSaludEmpresa: "N4",
  unicodigo: "T4",
  apellidos: "Z4",
  nombres: "AG4",
  sexo: "AO4",
  cedula: "AR4",
  fechaExamen: "BB4",

  antecedentesPersonales: "A8",
  antecedentesFamiliares: "A11",
  accidentesTrabajo_SI: "AE14",
  accidentesTrabajo_NO: "AS14",
  accidentesTrabajoEspecificar: "AJ14",
  accidentesTrabajoFechaDia: "BE14",
  accidentesTrabajoFechaMes: "BF14",
  accidentesTrabajoFechaAnio: "BH14",
  accidentesTrabajoObservacion: "A15",
  enfermedades_SI: "AE20",
  enfermedades_NO: "AS20",
  enfermedadesEspecificar: "AJ20",
  enfermedadesTrabajoFechaDia: "BE20",
  enfermedadesTrabajoFechaMes: "BF20",
  enfermedadesTrabajoFechaAnio: "BH20",
  enfermedadesTrabajoObservacion: "A23",
  enfermedadesComunes: "A26",

  tabaco_SI: "K32",
  tabaco_NO: "M32",
  tabacoTiempoConsumo: "O32",
  tabacoCantidad: "T32",
  tabacoExconsumidor: "Z32",
  tabacoTiempoAbstinencia: "AE32",
  alcohol_SI: "K33",
  alcohol_NO: "M33",
  alcoholTiempoConsumo: "O33",
  alcoholCantidad: "T33",
  alcoholExconsumidor: "Z33",
  alcoholTiempoAbstinencia: "AE33",
  otrasDrogas_SI: "K34",
  otrasDrogas_NO: "M34",
  otrasDrogasTiempoConsumo: "O34",
  otrasDrogasCantidad: "T34",
  otrasDrogasExconsumidor: "Z34",
  otrasDrogasTiempoAbstinencia: "AE34",
  actividadFisica_SI: "AS32",
  actividadFisica_NO: "AU32",
  actividadFisicaCual: "AW32",
  actividadFisicaTiempo: "BE32",
  medicacion_SI: "AS34",
  medicacion_NO: "AU34",
  medicacionCual: "AW34",
  medicacionTiempo: "BE34",

  areaRiesgoUno: "B40",
  actividadesRiesgoUno: "G40",
  mecanicoInstalaciones: "N40",
  mecanicoObjetos: "O40",
  mecanicoMaquinaria: "P40",
  mecanicoGolpes: "Q40",
  mecanicoCaida: "R40",
  mecanicoPersonas: "S40",
  mecanicoInmoviles: "T40",
  mecanicoMoviles: "U40",
  mecanicoFragmentos: "V40",
  mecanicoHerramientas: "W40",
  mecanicoPisada: "X40",
  mecanicoDistintoNivel: "Y40",
  mecanicoInflamables: "Z40",
  mecanicoExplosivos: "AA40",
  mecanicoDerrumbamiento: "AB40",
  mecanicoAgresion: "AC40",
  fisicoCalor: "AD40",
  fisicoFrio: "AE40",
  fisicoTermicos: "AF40",
  fisicoDirectos: "AG40",
  fisicoIndirectos: "AH40",
  fisicoIonizantes: "AI40",
  fisicoNoIonizante: "AJ40",
  fisicoRuido: "AK40",
  fisicoVibraciones: "AL40",
  fisicoPresiones: "AM40",
  fisicoIluminacion: "AN40",
  fisicoHumedad: "AO40",
  fisicoVentilacion: "AP40",
  fisicoOtros: "AQ40",
  quimicoVapores: "AR40",
  quimicoSolidos: "AS40",
  quimicoLiquidos: "AT40",
  quimicoToxicas: "AU40",
  quimicoCorrosivas: "AV40",
  quimicoParticulado: "AW40",
  quimicoNieblas: "AX40",
  quimicoHumos: "AY40",
  quimicoOtros: "AZ40",
  biologicoVirus: "BA40",
  biologicoBacterias: "BB40",
  biologicoParasitos: "BC40",
  biologicoHongos: "BD40",
  biologicoOrganicos: "BE40",
  biologicoVectores: "BF40",
  biologicoSelvaticos: "BG40",
  biologicoContaminados: "BH40",
  biologicoOtros: "BI40",

  areaRiesgoDos: "B45",
  actividadesRiesgoDos: "G45",
  ergonomicoDisenio: "N45",
  ergonomicoTension: "O45",
  ergonomicoFisica: "P45",
  ergonomicoCargas: "Q45",
  ergonomicoForzadas: "R45",
  ergonomicoRepetitivos: "S45",
  ergonomicoAcustico: "T45",
  ergonomicoTermico: "U45",
  ergonomicoLuminico: "V45",
  ergonomicoOtros: "W45",
  psicosocialMental: "X45",
  psicosocialPublico: "Y45",
  psicosocialMonotonias: "Z45",
  psicosocialLaboral: "AA45",
  psicosocialAutonomia: "AB45",
  psicosocialRotativos: "AC45",
  psicosocialInterpersonales: "AD45",
  psicosocialAcoso: "AE45",
  psicosocialTrabajo: "AF45",
  psicosocialDistribucion: "AG45",
  psicosocialResponsabilidad: "AH45",
  psicosocialOtros: "AI45",

  pa: "A50",
  temperatura: "I50",
  frecuenciaCardiaca: "O50",
  saturacionOxigeno: "V50",
  frecuenciaRespiratoria: "AC50",
  peso: "AJ50",
  talla: "AP50",
  imc: "AU50",
  perimetroAbdominal: "BB50",

  pielCicatrices_CP: "J54",
  pielCicatrices_SP: "L54",
  pielTatuajes_CP: "J55",
  pielTatuajes_SP: "L55",
  pielFaneras_CP: "J56",
  pielFaneras_SP: "L56",
  ojosParpados_CP: "J57",
  ojosParpados_SP: "L57",
  ojosConjuntivas_CP: "J58",
  ojosConjuntivas_SP: "L58",
  ojosPupilas_CP: "J59",
  ojosPupilas_SP: "L59",
  ojosCornea_CP: "J60",
  ojosCornea_SP: "L60",
  ojoMovilidad_CP: "J61",
  ojoMovilidad_SP: "L61",
  oidoAuditivoExterno_CP: "V54",
  oidoAuditivoExterno_SP: "X54",
  oidoPabellon_CP: "V55",
  oidoPabellon_SP: "X55",
  oidoTimpanos_CP: "V56",
  oidoTimpanos_SP: "X56",
  oroLabios_CP: "V57",
  oroLabios_SP: "X57",
  oroLengua_CP: "V58",
  oroLengua_SP: "X58",
  oroFaringe_CP: "V59",
  oroFaringe_SP: "X59",
  oroAmigdalas_CP: "V60",
  oroAmigdalas_SP: "X60",
  oroDentadura_CP: "V61",
  oroDentadura_SP: "X61",
  narizTabique_CP: "AJ54",
  narizTabique_SP: "AL54",
  narizCornete_CP: "AJ55",
  narizCornete_SP: "AL55",
  narizMucosa_CP: "AJ56",
  narizMucosa_SP: "AL56",
  narizSenos_CP: "AJ57",
  narizSenos_SP: "AL57",
  cuelloTiroides_CP: "AJ58",
  cuelloTiroides_SP: "AL58",
  cuelloMovilidad_CP: "AJ59",
  cuelloMovilidad_SP: "AL59",
  cuelloMamas_CP: "AJ60",
  cuelloMamas_SP: "AL60",
  cuelloCorazon_CP: "AJ61",
  cuelloCorazon_SP: "AL61",
  torsoPulmones_CP: "AU54",
  torsoPulmones_SP: "AW54",
  torsoParrilla_CP: "AU55",
  torsoParrilla_SP: "AW55",
  abdomenVisceras_CP: "AU56",
  abdomenVisceras_SP: "AW56",
  abdomenParedAbdominal_CP: "AU57",
  abdomenParedAbdominal_SP: "AW57",
  abdomenFlexibilidad_CP: "AU58",
  abdomenFlexibilidad_SP: "AW58",
  columnaDesviacion_CP: "AU59",
  columnaDesviacion_SP: "AW59",
  columnaDolor_CP: "AU61",
  columnaDolor_SP: "AW61",
  pelvisPelvis_CP: "BF54",
  pelvisPelvis_SP: "BH54",
  pelvisGenitales_CP: "BF55",
  pelvisGenitales_SP: "BH55",
  extremidadesVascular_CP: "BF56",
  extremidadesVascular_SP: "BH56",
  extremidadesMSuperiores_CP: "BF57",
  extremidadesMSuperiores_SP: "BH57",
  extremidadesMInferiores_CP: "BF58",
  extremidadesMInferiores_SP: "BH58",
  neurologicoFuerza_CP_SP: "BF59",
  neurologicoFuerza_SP: "BH59",
  neurologicoSensibilidad_CP: "BF60",
  neurologicoSensibilidad_SP: "BH60",
  neurologicoMarcha_CP: "BF61",
  neurologicoMarcha_SP: "BH61",
  neurologicoReflejos_CP: "BF62",
  neurologicoReflejos_SP: "BH62",
  efrObservaciones: "A63",

  examenesStart: { row: 72, colExamen: 1, colFecha: 13, colResultado: 18 },
  examenesObservaciones: "F76",

  diagnoticosStart: {
    row: 81,
    colDiagnostico: 2,
    colCIE: 28,
    colOIT: 33,
    colPresuntivo: 38,
    colDInicial: 45,
    colDInicialCL: 51,
    colDControl: 56,
  },
  apto: "M87",
  aptoOnservacion: "AC87",
  aptoLimitado: "AT87",
  noApto: "BG87",
  tipoObservacion: "P88",
  tipoLimitacion: "P89",

  fechaAtencion: "D94",
  horaAtencion: "K94",
  profesionalNombres: "R94",
  profesionalCodigo: "AE94",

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

type Riesgo = {
  checked: boolean;
  detalle: string;
};

type RiesgosMecanicos = Record<string, Riesgo>;
type RiesgosFisicos = Record<string, Riesgo>;
type RiesgosQuimicos = Record<string, Riesgo>;
type RiesgosBiologicos = Record<string, Riesgo>;
type RiesgosErgonomicos = Record<string, Riesgo>;
type RiesgosPsicosociales = Record<string, Riesgo>;

interface MedicalRetiroFormData {
  formularioN: string;

  institucionSistema: string;
  codigoCIIU: string;
  establecimientoSaludEmpresa: string;
  unicodigo: string;
  apellidos: string;
  nombres: string;
  sexo: string;
  cedula: string;
  fechaExamen: string;

  antecedentesPersonales: string;
  antecedentesFamiliares: string;
  accidentesTrabajo: string;
  accidentesTrabajoEspecificar: string;
  accidentesTrabajoFecha: string;
  accidentesTrabajoObservacion: string;
  enfermedades: string;
  enfermedadesEspecificar: string;
  enfermedadesTrabajoFecha: string;
  enfermedadesTrabajoFechaDia: string;
  enfermedadesTrabajoFechaMes: string;
  enfermedadesTrabajoFechaAnio: string;
  enfermedadesTrabajoObservacion: string;
  enfermedadesComunes: string;

  tabaco: string;
  tabacoTiempoConsumo: string;
  tabacoCantidad: string;
  tabacoExconsumidor: string;
  tabacoTiempoAbstinencia: string;
  alcohol: string;
  alcoholTiempoConsumo: string;
  alcoholCantidad: string;
  alcoholExconsumidor: string;
  alcoholTiempoAbstinencia: string;
  otrasDrogas: string;
  otrasDrogasTiempoConsumo: string;
  otrasDrogasCantidad: string;
  otrasDrogasExconsumidor: string;
  otrasDrogasTiempoAbstinencia: string;
  actividadFisica: string;
  actividadFisicaCual: string;
  actividadFisicaTiempo: string;
  medicacion: string;
  medicacionCual: string;
  medicacionTiempo: string;

  areaRiesgoUno: string;
  actividadesRiesgoUno: string;
  riesgosMecanicos: RiesgosMecanicos;
  riesgosFisicos: RiesgosFisicos;
  riesgosQuimicos: RiesgosQuimicos;
  riesgosBiologicos: RiesgosBiologicos;

  areaRiesgoDos: string;
  actividadesRiesgoDos: string;
  riesgosErgonomicos: RiesgosErgonomicos;
  riesgosPsicosociales: RiesgosPsicosociales;

  pa: string;
  temperatura: string;
  frecuenciaCardiaca: string;
  saturacionOxigeno: string;
  frecuenciaRespiratoria: string;
  peso: string;
  talla: string;
  imc: string;
  perimetroAbdominal: string;

  efr: Record<string, CP_SP>;
  efrObservaciones: string;

  examenes: ExamenFila[];
  diagnosticos: DiagnosticFila[];
  examenesObservaciones: string;
  aptitud: string;
  tipoObservacion: string;
  tipoLimitacion: string;

  condicionSalida: string;

  detalleEstadoSalud: string;

  fechaAtencion: string;
  horaAtencion: string;
  profesionalNombres: string;
  profesionalCodigo: string;

  thNombreApellido: string;
}

const REGIONES_EFR = [
  "Cabeza",
  "Cuello",
  "Tórax",
  "Abdomen",
  "Pelvis",
  "Columna",
  "Miembros Superiores",
  "Miembros Inferiores",
  "Piel y Faneras",
  "Ojos",
  "Oídos",
  "Nariz",
  "Oro faringe",
  "Corazón",
  "Pulmones",
  "Vascular",
  "Neurológico",
];

const REGIONES_EFR_CATEGORIZADAS = {
  Piel: ["Cicatrices", "Tatuajes", "Piel y Faneras"],
  Ojos: ["Párpados", "Conjuntivas", "Pupilas", "Córnea", "Movilidad O."],
  Oído: ["Auditivo externo", "Pabellón", "Tímpanos"],
  "Oro faringe": ["Labios", "Lengua", "Faringe", "Amígdalas", "Dentadura"],
  Nariz: ["Tabique", "Cornetes", "Mucosas", "Senos paranasales"],
  Cuello: ["Tiroides/masas", "Movilidad C.", "Mamas", "Corazón"],
  Torso: ["Pulmones", "Parrilla Costal"],
  Abdomen: ["Vísceras", "Pared abdominal", "Flexibilidad"],
  Columna: ["Desviación", "Dolor"],
  Pelvis: ["Pelvis", "Genitales"],
  Extremidades: ["Vascular", "Miembros superiores", "Miembros inferiores"],
  Neurológico: ["Fuerza", "Sensibilidad", "Marcha", "Reflejos"],
};

function makeEmptyEFR(): Record<string, CP_SP> {
  const o: Record<string, CP_SP> = {};

  Object.entries(REGIONES_EFR_CATEGORIZADAS).forEach(
    ([categoria, subregiones]) => {
      subregiones.forEach((sub) => {
        o[sub] = "" as CP_SP;
      });
    },
  );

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

async function exportToExcel(formData: MedicalRetiroFormData) {
  const resp = await fetch("/Form. HCU 078 - 2017 (EP) P Oc.xlsx");
  if (!resp.ok)
    throw new Error("No se pudo cargar /Form. HCU 078 - 2017 (EP) P Oc.xlsx");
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
  set(CELL.codigoCIIU, formData.codigoCIIU);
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

  set(CELL.antecedentesPersonales, formData.antecedentesPersonales);
  set(CELL.antecedentesFamiliares, formData.antecedentesFamiliares);

  set(
    CELL.accidentesTrabajo_SI,
    formData.accidentesTrabajo === "SI" ? "X" : "",
  );
  set(
    CELL.accidentesTrabajo_NO,
    formData.accidentesTrabajo === "NO" ? "X" : "",
  );

  set(CELL.accidentesTrabajoEspecificar, formData.accidentesTrabajoEspecificar);

  const fecha = formData.accidentesTrabajoFecha.split(" ")[0];
  const [anioTrabajo, mesTrabajo, diaTrabajo] = fecha.split("-");

  set(CELL.accidentesTrabajoFechaDia, diaTrabajo);
  set(CELL.accidentesTrabajoFechaMes, mesTrabajo);
  set(CELL.accidentesTrabajoFechaAnio, anioTrabajo);
  set(CELL.accidentesTrabajoObservacion, formData.accidentesTrabajoObservacion);

  set(CELL.enfermedades_SI, formData.enfermedades === "SI" ? "X" : "");
  set(CELL.enfermedades_NO, formData.enfermedades === "NO" ? "X" : "");

  set(CELL.enfermedadesEspecificar, formData.enfermedadesEspecificar);

  const fechaEnfermedades = formData.enfermedadesTrabajoFecha.split(" ")[0];
  const [anioEnfermedades, mesEnfermedades, diaEnfermedades] =
    fechaEnfermedades.split("-");

  set(CELL.enfermedadesTrabajoFechaDia, diaEnfermedades);
  set(CELL.enfermedadesTrabajoFechaMes, mesEnfermedades);
  set(CELL.enfermedadesTrabajoFechaAnio, anioEnfermedades);
  set(
    CELL.enfermedadesTrabajoObservacion,
    formData.enfermedadesTrabajoObservacion,
  );
  set(CELL.enfermedadesComunes, formData.enfermedadesComunes);

  set(CELL.tabaco_SI, formData.tabaco === "SI" ? "X" : "");
  set(CELL.tabaco_NO, formData.tabaco === "NO" ? "X" : "");

  set(CELL.tabacoTiempoConsumo, formData.tabacoTiempoConsumo);
  set(CELL.tabacoCantidad, formData.tabacoCantidad);
  set(CELL.tabacoExconsumidor, formData.tabacoExconsumidor);
  set(CELL.tabacoTiempoAbstinencia, formData.tabacoTiempoAbstinencia);

  set(CELL.alcohol_SI, formData.alcohol === "SI" ? "X" : "");
  set(CELL.alcohol_NO, formData.alcohol === "NO" ? "X" : "");
  set(CELL.alcoholTiempoConsumo, formData.alcoholTiempoConsumo);
  set(CELL.alcoholCantidad, formData.alcoholCantidad);
  set(CELL.alcoholExconsumidor, formData.alcoholExconsumidor);
  set(CELL.alcoholTiempoAbstinencia, formData.alcoholTiempoAbstinencia);

  set(CELL.otrasDrogas_SI, formData.otrasDrogas === "SI" ? "X" : "");
  set(CELL.otrasDrogas_NO, formData.otrasDrogas === "NO" ? "X" : "");
  set(CELL.otrasDrogasTiempoConsumo, formData.otrasDrogasTiempoConsumo);
  set(CELL.otrasDrogasCantidad, formData.otrasDrogasCantidad);
  set(CELL.otrasDrogasExconsumidor, formData.otrasDrogasExconsumidor);
  set(CELL.otrasDrogasTiempoAbstinencia, formData.otrasDrogasTiempoAbstinencia);

  set(CELL.actividadFisica_SI, formData.actividadFisica === "SI" ? "X" : "");
  set(CELL.actividadFisica_NO, formData.actividadFisica === "NO" ? "X" : "");
  set(CELL.actividadFisicaCual, formData.actividadFisicaCual);
  set(CELL.actividadFisicaTiempo, formData.actividadFisicaTiempo);

  set(CELL.medicacion_SI, formData.medicacion === "SI" ? "X" : "");
  set(CELL.medicacion_NO, formData.medicacion === "NO" ? "X" : "");
  set(CELL.medicacionCual, formData.medicacionCual);
  set(CELL.medicacionTiempo, formData.medicacionTiempo);

  set(CELL.areaRiesgoUno, formData.areaRiesgoUno);
  set(CELL.actividadesRiesgoUno, formData.actividadesRiesgoUno);

  set(CELL.areaRiesgoDos, formData.areaRiesgoDos);
  set(CELL.actividadesRiesgoDos, formData.actividadesRiesgoDos);

  function marcarCelda(
    celda: string,
    riesgoEsperado: string,
    riesgos: Record<string, { checked: boolean; detalle: string }>,
  ) {
    const encontrado = Object.entries(riesgos || {}).some(
      ([nombreRiesgo, datos]) =>
        datos.checked && nombreRiesgo === riesgoEsperado,
    );

    set(celda, encontrado ? "X" : "");
  }

  marcarCelda(
    CELL.mecanicoInstalaciones,
    "Atrapamiento en instalaciones",
    formData.riesgosMecanicos,
  );
  marcarCelda(
    CELL.mecanicoObjetos,
    "Atrapamiento por o entre objetos",
    formData.riesgosMecanicos,
  );
  marcarCelda(
    CELL.mecanicoMaquinaria,
    "Atrapamiento por vuelco de maquinaria o vehículos",
    formData.riesgosMecanicos,
  );
  marcarCelda(
    CELL.mecanicoGolpes,
    "Atropello o  golpes por vehículos",
    formData.riesgosMecanicos,
  );
  marcarCelda(
    CELL.mecanicoCaida,
    "Caída de objetos",
    formData.riesgosMecanicos,
  );
  marcarCelda(
    CELL.mecanicoPersonas,
    "Caídas de personas al mismo  nivel",
    formData.riesgosMecanicos,
  );
  marcarCelda(
    CELL.mecanicoInmoviles,
    "Choque contra objetos inmóviles",
    formData.riesgosMecanicos,
  );
  marcarCelda(
    CELL.mecanicoMoviles,
    "Choque contra objetos móviles",
    formData.riesgosMecanicos,
  );
  marcarCelda(
    CELL.mecanicoFragmentos,
    "Proyección de fragmentos o partículas",
    formData.riesgosMecanicos,
  );
  marcarCelda(
    CELL.mecanicoHerramientas,
    "Golpes/cortes por objetos y/o herramientas",
    formData.riesgosMecanicos,
  );
  marcarCelda(
    CELL.mecanicoPisada,
    "Pisada sobre objetos",
    formData.riesgosMecanicos,
  );
  marcarCelda(
    CELL.mecanicoDistintoNivel,
    "Caídas de personas a distinto nivel",
    formData.riesgosMecanicos,
  );
  marcarCelda(
    CELL.mecanicoInflamables,
    "Manejo de productos inflamables",
    formData.riesgosMecanicos,
  );
  marcarCelda(
    CELL.mecanicoExplosivos,
    "Manejo de Explosivos",
    formData.riesgosMecanicos,
  );
  marcarCelda(
    CELL.mecanicoDerrumbamiento,
    "Desplome o derrumbamiento",
    formData.riesgosMecanicos,
  );
  marcarCelda(
    CELL.mecanicoAgresion,
    "Agresión física",
    formData.riesgosMecanicos,
  );

  marcarCelda(
    CELL.fisicoCalor,
    "Temperaturas extremas (Calor)",
    formData.riesgosFisicos,
  );
  marcarCelda(
    CELL.fisicoFrio,
    "Temperaturas extremas (Frío)",
    formData.riesgosFisicos,
  );
  marcarCelda(
    CELL.fisicoTermicos,
    "Contactos térmicos",
    formData.riesgosFisicos,
  );
  marcarCelda(
    CELL.fisicoDirectos,
    "Eléctricos directos",
    formData.riesgosFisicos,
  );
  marcarCelda(
    CELL.fisicoIndirectos,
    "Eléctricos indirectos",
    formData.riesgosFisicos,
  );
  marcarCelda(
    CELL.fisicoIonizantes,
    "Rad. ionizantes",
    formData.riesgosFisicos,
  );
  marcarCelda(
    CELL.fisicoNoIonizante,
    "Rad. no ionizante",
    formData.riesgosFisicos,
  );
  marcarCelda(CELL.fisicoRuido, "Ruido", formData.riesgosFisicos);
  marcarCelda(CELL.fisicoVibraciones, "Vibraciones", formData.riesgosFisicos);
  marcarCelda(CELL.fisicoPresiones, "Presiones altas", formData.riesgosFisicos);
  marcarCelda(CELL.fisicoIluminacion, "Iluminación", formData.riesgosFisicos);
  marcarCelda(CELL.fisicoHumedad, "Humedad", formData.riesgosFisicos);
  marcarCelda(CELL.fisicoVentilacion, "Ventilación", formData.riesgosFisicos);
  marcarCelda(CELL.fisicoOtros, "Otros F.", formData.riesgosFisicos);

  marcarCelda(CELL.quimicoVapores, "Gases y vapores", formData.riesgosQuimicos);
  marcarCelda(
    CELL.quimicoSolidos,
    "Aerosoles sólidos",
    formData.riesgosQuimicos,
  );
  marcarCelda(
    CELL.quimicoLiquidos,
    "Aerosoles líquidos",
    formData.riesgosQuimicos,
  );
  marcarCelda(
    CELL.quimicoToxicas,
    "Exposición a sustancias nocivas o tóxicas",
    formData.riesgosQuimicos,
  );
  marcarCelda(
    CELL.quimicoCorrosivas,
    "Contactos con sustancias cáusticas y/o corrosivas",
    formData.riesgosQuimicos,
  );
  marcarCelda(
    CELL.quimicoParticulado,
    "Material particulado",
    formData.riesgosQuimicos,
  );
  marcarCelda(CELL.quimicoNieblas, "Nieblas", formData.riesgosQuimicos);
  marcarCelda(CELL.quimicoHumos, "Humus", formData.riesgosQuimicos);
  marcarCelda(CELL.quimicoOtros, "Otros Q.", formData.riesgosQuimicos);

  marcarCelda(
    CELL.biologicoVirus,
    "Exposición a virus",
    formData.riesgosBiologicos,
  );
  marcarCelda(
    CELL.biologicoBacterias,
    "Exposición a bacterias",
    formData.riesgosBiologicos,
  );
  marcarCelda(CELL.biologicoParasitos, "Parásitos", formData.riesgosBiologicos);
  marcarCelda(
    CELL.biologicoHongos,
    "Exposición a hongos",
    formData.riesgosBiologicos,
  );
  marcarCelda(
    CELL.biologicoOrganicos,
    "Exposición a derivados orgánicos",
    formData.riesgosBiologicos,
  );
  marcarCelda(
    CELL.biologicoVectores,
    "Exposición a vectores",
    formData.riesgosBiologicos,
  );
  marcarCelda(
    CELL.biologicoSelvaticos,
    "Exposición a animales selváticos: tarántulas, serpientes",
    formData.riesgosBiologicos,
  );
  marcarCelda(
    CELL.biologicoContaminados,
    "Exposición a alimentos contaminados",
    formData.riesgosBiologicos,
  );
  marcarCelda(CELL.biologicoOtros, "Otros B.", formData.riesgosBiologicos);

  marcarCelda(
    CELL.ergonomicoDisenio,
    "Diseño del puesto de trabajo",
    formData.riesgosErgonomicos,
  );
  marcarCelda(
    CELL.ergonomicoTension,
    "Sobre esfuerzo físico/sobre tensión",
    formData.riesgosErgonomicos,
  );
  marcarCelda(
    CELL.ergonomicoFisica,
    "Sobrecarga física",
    formData.riesgosErgonomicos,
  );
  marcarCelda(
    CELL.ergonomicoCargas,
    "Manejo manual de cargas",
    formData.riesgosErgonomicos,
  );
  marcarCelda(
    CELL.ergonomicoForzadas,
    "Posturas forzadas",
    formData.riesgosErgonomicos,
  );
  marcarCelda(
    CELL.ergonomicoRepetitivos,
    "Movimientos repetitivos",
    formData.riesgosErgonomicos,
  );
  marcarCelda(
    CELL.ergonomicoAcustico,
    "Disconfort acústico",
    formData.riesgosErgonomicos,
  );
  marcarCelda(
    CELL.ergonomicoTermico,
    "Disconfort térmico",
    formData.riesgosErgonomicos,
  );
  marcarCelda(
    CELL.ergonomicoLuminico,
    "Disconfort lumínico",
    formData.riesgosErgonomicos,
  );
  marcarCelda(CELL.ergonomicoOtros, "Otros E.", formData.riesgosErgonomicos);

  marcarCelda(
    CELL.psicosocialMental,
    "Carga mental",
    formData.riesgosPsicosociales,
  );
  marcarCelda(
    CELL.psicosocialPublico,
    "Atención al público",
    formData.riesgosPsicosociales,
  );
  marcarCelda(
    CELL.psicosocialMonotonias,
    "Monotonías",
    formData.riesgosPsicosociales,
  );
  marcarCelda(
    CELL.psicosocialLaboral,
    "Sobrecarga laboral",
    formData.riesgosPsicosociales,
  );
  marcarCelda(
    CELL.psicosocialAutonomia,
    "Autonomía",
    formData.riesgosPsicosociales,
  );
  marcarCelda(
    CELL.psicosocialRotativos,
    "Turnos rotativos",
    formData.riesgosPsicosociales,
  );
  marcarCelda(
    CELL.psicosocialInterpersonales,
    "Relaciones interpesonales",
    formData.riesgosPsicosociales,
  );
  marcarCelda(
    CELL.psicosocialAcoso,
    "Acoso laboral",
    formData.riesgosPsicosociales,
  );
  marcarCelda(
    CELL.psicosocialTrabajo,
    "Organización del trabajo",
    formData.riesgosPsicosociales,
  );
  marcarCelda(
    CELL.psicosocialDistribucion,
    "Distribución del trabajo",
    formData.riesgosPsicosociales,
  );
  marcarCelda(
    CELL.psicosocialResponsabilidad,
    "Alta responsabilidad",
    formData.riesgosPsicosociales,
  );
  marcarCelda(CELL.psicosocialOtros, "Otros P.", formData.riesgosPsicosociales);

  set(CELL.pa, formData.pa);
  set(CELL.temperatura, formData.temperatura);
  set(CELL.frecuenciaCardiaca, formData.frecuenciaCardiaca);
  set(CELL.saturacionOxigeno, formData.saturacionOxigeno);
  set(CELL.frecuenciaRespiratoria, formData.frecuenciaRespiratoria);
  set(CELL.peso, formData.peso);
  set(CELL.talla, formData.talla);
  set(CELL.imc, formData.imc);
  set(CELL.perimetroAbdominal, formData.perimetroAbdominal);

  function llenarCeldaEFR(
    celdaCP: string,
    celdaSP: string,
    nombreEFR: string,
    efr: Record<string, string>,
  ) {
    const valor = efr[nombreEFR] || "";

    if (valor === "SP") {
      set(celdaSP, "X");
      set(celdaCP, "");
    } else if (valor === "CP") {
      set(celdaCP, "X");
      set(celdaSP, "");
    } else {
      set(celdaSP, "");
      set(celdaCP, "");
    }
  }

  llenarCeldaEFR(
    CELL.pielCicatrices_CP,
    CELL.pielCicatrices_SP,
    "Cicatrices",
    formData.efr,
  );
  llenarCeldaEFR(
    CELL.pielTatuajes_CP,
    CELL.pielTatuajes_SP,
    "Tatuajes",
    formData.efr,
  );
  llenarCeldaEFR(
    CELL.pielFaneras_CP,
    CELL.pielFaneras_SP,
    "Piel y Faneras",
    formData.efr,
  );

  llenarCeldaEFR(
    CELL.ojosParpados_CP,
    CELL.ojosParpados_SP,
    "Párpados",
    formData.efr,
  );
  llenarCeldaEFR(
    CELL.ojosConjuntivas_CP,
    CELL.ojosConjuntivas_SP,
    "Conjuntivas",
    formData.efr,
  );
  llenarCeldaEFR(
    CELL.ojosPupilas_CP,
    CELL.ojosPupilas_SP,
    "Pupilas",
    formData.efr,
  );
  llenarCeldaEFR(
    CELL.ojosCornea_CP,
    CELL.ojosCornea_SP,
    "Córnea",
    formData.efr,
  );
  llenarCeldaEFR(
    CELL.ojoMovilidad_CP,
    CELL.ojoMovilidad_SP,
    "Movilidad",
    formData.efr,
  );

  llenarCeldaEFR(
    CELL.oidoAuditivoExterno_CP,
    CELL.oidoAuditivoExterno_SP,
    "Auditivo externo",
    formData.efr,
  );
  llenarCeldaEFR(
    CELL.oidoPabellon_CP,
    CELL.oidoPabellon_SP,
    "Pabellón",
    formData.efr,
  );
  llenarCeldaEFR(
    CELL.oidoTimpanos_CP,
    CELL.oidoTimpanos_SP,
    "Tímpanos",
    formData.efr,
  );

  llenarCeldaEFR(CELL.oroLabios_CP, CELL.oroLabios_SP, "Labios", formData.efr);
  llenarCeldaEFR(CELL.oroLengua_CP, CELL.oroLengua_SP, "Lengua", formData.efr);
  llenarCeldaEFR(
    CELL.oroFaringe_CP,
    CELL.oroFaringe_SP,
    "Faringe",
    formData.efr,
  );
  llenarCeldaEFR(
    CELL.oroAmigdalas_CP,
    CELL.oroAmigdalas_SP,
    "Amígdalas",
    formData.efr,
  );
  llenarCeldaEFR(
    CELL.oroDentadura_CP,
    CELL.oroDentadura_SP,
    "Dentadura",
    formData.efr,
  );

  llenarCeldaEFR(
    CELL.narizTabique_CP,
    CELL.narizTabique_SP,
    "Tabique",
    formData.efr,
  );
  llenarCeldaEFR(
    CELL.narizCornete_CP,
    CELL.narizCornete_SP,
    "Cornetes",
    formData.efr,
  );
  llenarCeldaEFR(
    CELL.narizMucosa_CP,
    CELL.narizMucosa_SP,
    "Mucosas",
    formData.efr,
  );
  llenarCeldaEFR(
    CELL.narizSenos_CP,
    CELL.narizSenos_SP,
    "Senos paranasales",
    formData.efr,
  );

  llenarCeldaEFR(
    CELL.cuelloTiroides_CP,
    CELL.cuelloTiroides_SP,
    "Tiroides/masas",
    formData.efr,
  );
  llenarCeldaEFR(
    CELL.cuelloMovilidad_CP,
    CELL.cuelloMovilidad_SP,
    "Movilidad",
    formData.efr,
  );
  llenarCeldaEFR(
    CELL.cuelloMamas_CP,
    CELL.cuelloMamas_SP,
    "Mamas",
    formData.efr,
  );
  llenarCeldaEFR(
    CELL.cuelloCorazon_CP,
    CELL.cuelloCorazon_SP,
    "Corazón",
    formData.efr,
  );

  llenarCeldaEFR(
    CELL.torsoPulmones_CP,
    CELL.torsoPulmones_SP,
    "Pulmones",
    formData.efr,
  );
  llenarCeldaEFR(
    CELL.torsoParrilla_CP,
    CELL.torsoParrilla_SP,
    "Parrilla Costal",
    formData.efr,
  );

  llenarCeldaEFR(
    CELL.abdomenVisceras_CP,
    CELL.abdomenVisceras_SP,
    "Vísceras",
    formData.efr,
  );
  llenarCeldaEFR(
    CELL.abdomenParedAbdominal_CP,
    CELL.abdomenParedAbdominal_SP,
    "Pared abdominal",
    formData.efr,
  );
  llenarCeldaEFR(
    CELL.abdomenFlexibilidad_CP,
    CELL.abdomenFlexibilidad_SP,
    "Flexibilidad",
    formData.efr,
  );

  llenarCeldaEFR(
    CELL.columnaDesviacion_CP,
    CELL.columnaDesviacion_SP,
    "Desviación",
    formData.efr,
  );
  llenarCeldaEFR(
    CELL.columnaDolor_CP,
    CELL.columnaDolor_SP,
    "Dolor",
    formData.efr,
  );

  llenarCeldaEFR(
    CELL.pelvisPelvis_CP,
    CELL.pelvisPelvis_SP,
    "Pelvis",
    formData.efr,
  );
  llenarCeldaEFR(
    CELL.pelvisGenitales_CP,
    CELL.pelvisGenitales_SP,
    "Genitales",
    formData.efr,
  );

  llenarCeldaEFR(
    CELL.extremidadesVascular_CP,
    CELL.extremidadesVascular_SP,
    "Vascular",
    formData.efr,
  );
  llenarCeldaEFR(
    CELL.extremidadesMSuperiores_CP,
    CELL.extremidadesMSuperiores_SP,
    "Miembros superiores",
    formData.efr,
  );
  llenarCeldaEFR(
    CELL.extremidadesMInferiores_CP,
    CELL.extremidadesMInferiores_SP,
    "Miembros inferiores",
    formData.efr,
  );

  llenarCeldaEFR(
    CELL.neurologicoFuerza_CP_SP,
    CELL.neurologicoFuerza_SP,
    "Fuerza",
    formData.efr,
  );
  llenarCeldaEFR(
    CELL.neurologicoSensibilidad_CP,
    CELL.neurologicoSensibilidad_SP,
    "Sensibilidad",
    formData.efr,
  );
  llenarCeldaEFR(
    CELL.neurologicoMarcha_CP,
    CELL.neurologicoMarcha_SP,
    "Marcha",
    formData.efr,
  );
  llenarCeldaEFR(
    CELL.neurologicoReflejos_CP,
    CELL.neurologicoReflejos_SP,
    "Reflejos",
    formData.efr,
  );

  set(CELL.efrObservaciones, formData.efrObservaciones);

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
  set(CELL.examenesObservaciones, formData.examenesObservaciones);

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
  a.download = `MSP-078_${formData.nombres || "formulario"}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}

// ============================================
// FUNCIONES DE ANÁLISIS DE SIGNOS VITALES
// ============================================

const analizarTensionArterial = (ta: string) => {
  if (!ta || !ta.includes("/")) return null;
  const [sistolica, diastolica] = ta.split("/").map((v) => parseInt(v.trim()));
  if (isNaN(sistolica) || isNaN(diastolica)) return null;
  if (sistolica >= 180 || diastolica >= 120)
    return { nivel: "crítico", mensaje: "Crisis hipertensiva" };
  if (sistolica >= 140 || diastolica >= 90)
    return { nivel: "alto", mensaje: "Hipertensión arterial" };
  if (sistolica >= 130 || diastolica >= 80)
    return { nivel: "elevado", mensaje: "Presión arterial elevada" };
  if (sistolica < 90 || diastolica < 60)
    return { nivel: "bajo", mensaje: "Hipotensión arterial" };
  return { nivel: "normal", mensaje: "Normal" };
};

const analizarFrecuenciaCardiaca = (fc: string, edad: string) => {
  const fcNum = parseInt(fc);
  if (isNaN(fcNum)) return null;
  const edadNum = parseInt(edad) || 30;
  let min = 60,
    max = 100;
  if (edadNum < 1) {
    min = 120;
    max = 160;
  } else if (edadNum < 2) {
    min = 100;
    max = 150;
  } else if (edadNum < 6) {
    min = 90;
    max = 140;
  } else if (edadNum < 12) {
    min = 70;
    max = 120;
  } else if (edadNum < 18) {
    min = 60;
    max = 105;
  }
  if (fcNum > max + 40)
    return { nivel: "crítico", mensaje: "Taquicardia severa" };
  if (fcNum > max) return { nivel: "alto", mensaje: "Taquicardia" };
  if (fcNum < min - 20)
    return { nivel: "crítico", mensaje: "Bradicardia severa" };
  if (fcNum < min) return { nivel: "bajo", mensaje: "Bradicardia" };
  return { nivel: "normal", mensaje: "Normal" };
};

const analizarFrecuenciaRespiratoria = (fr: string, edad: string) => {
  const frNum = parseInt(fr);
  if (isNaN(frNum)) return null;
  const edadNum = parseInt(edad) || 30;
  let min = 12,
    max = 20;
  if (edadNum < 1) {
    min = 30;
    max = 60;
  } else if (edadNum < 2) {
    min = 24;
    max = 40;
  } else if (edadNum < 6) {
    min = 20;
    max = 30;
  } else if (edadNum < 12) {
    min = 18;
    max = 25;
  }
  if (frNum > max + 10)
    return { nivel: "crítico", mensaje: "Taquipnea severa" };
  if (frNum > max) return { nivel: "alto", mensaje: "Taquipnea" };
  if (frNum < min - 5) return { nivel: "crítico", mensaje: "Bradipnea severa" };
  if (frNum < min) return { nivel: "bajo", mensaje: "Bradipnea" };
  return { nivel: "normal", mensaje: "Normal" };
};

const analizarTemperatura = (temp: string, tipo: "bucal" | "axilar") => {
  const tempNum = parseFloat(temp);
  if (isNaN(tempNum)) return null;
  const min = tipo === "bucal" ? 36.5 : 36.0;
  const max = tipo === "bucal" ? 37.5 : 37.0;
  if (tempNum >= 39) return { nivel: "crítico", mensaje: "Fiebre alta" };
  if (tempNum >= 38) return { nivel: "alto", mensaje: "Fiebre" };
  if (tempNum > max) return { nivel: "elevado", mensaje: "Febrícula" };
  if (tempNum < 35) return { nivel: "crítico", mensaje: "Hipotermia" };
  if (tempNum < min) return { nivel: "bajo", mensaje: "Temperatura baja" };
  return { nivel: "normal", mensaje: "Normal" };
};

const analizarSaturacionO2 = (sat: string) => {
  const satNum = parseInt(sat);
  if (isNaN(satNum)) return null;
  if (satNum < 90) return { nivel: "crítico", mensaje: "Hipoxemia severa" };
  if (satNum < 92) return { nivel: "alto", mensaje: "Hipoxemia moderada" };
  if (satNum < 95) return { nivel: "elevado", mensaje: "Hipoxemia leve" };
  return { nivel: "normal", mensaje: "Normal" };
};

const calcularYAnalizarIMC = (peso: string, talla: string) => {
  const pesoNum = parseFloat(peso);
  const tallaNum = parseFloat(talla);
  if (isNaN(pesoNum) || isNaN(tallaNum) || tallaNum === 0) return null;
  const tallaM = tallaNum; // Ya está en metros
  const imc = pesoNum / (tallaM * tallaM);
  const imcRedondeado = imc.toFixed(1);
  if (imc < 16)
    return {
      valor: imcRedondeado,
      nivel: "anormal",
      mensaje: "Delgadez severa",
    };
  if (imc < 18.5)
    return { valor: imcRedondeado, nivel: "anormal", mensaje: "Bajo peso" };
  if (imc < 25)
    return { valor: imcRedondeado, nivel: "normal", mensaje: "Peso normal" };
  if (imc < 27)
    return {
      valor: imcRedondeado,
      nivel: "anormal",
      mensaje: "Sobrepeso leve",
    };
  if (imc < 30)
    return { valor: imcRedondeado, nivel: "anormal", mensaje: "Sobrepeso" };
  if (imc < 35)
    return {
      valor: imcRedondeado,
      nivel: "anormal",
      mensaje: "Obesidad grado I",
    };
  if (imc < 40)
    return {
      valor: imcRedondeado,
      nivel: "anormal",
      mensaje: "Obesidad grado II",
    };
  return {
    valor: imcRedondeado,
    nivel: "anormal",
    mensaje: "Obesidad grado III",
  };
};

const analizarPerimetroAbdominal = (perimetro: string, sexo: string) => {
  const perimetroNum = parseFloat(perimetro);
  if (isNaN(perimetroNum)) return null;

  // Determinar límite según sexo
  const limite = sexo === "M" ? 94 : sexo === "F" ? 80 : 94; // Por defecto masculino si no se especifica
  const sexoTexto =
    sexo === "M" ? "hombres" : sexo === "F" ? "mujeres" : "adultos";

  if (perimetroNum >= limite + 10) {
    return {
      nivel: "alto",
      mensaje: `Obesidad abdominal severa (${sexoTexto})`,
    };
  }
  if (perimetroNum >= limite) {
    return { nivel: "elevado", mensaje: `Obesidad abdominal (${sexoTexto})` };
  }

  return { nivel: "normal", mensaje: "Normal" };
};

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
      codigoCIIU: "4.0",
      establecimientoSaludEmpresa: "EP - EMA",
      unicodigo: "34018",
      apellidos: "",
      nombres: "",
      sexo: "",
      cedula: "",
      fechaExamen: new Date().toISOString().split("T")[0],
      antecedentesPersonales: "",
      antecedentesFamiliares: "",
      accidentesTrabajo: "",
      accidentesTrabajoEspecificar: "",
      accidentesTrabajoFecha: "",
      accidentesTrabajoObservacion: "",
      enfermedades: "",
      enfermedadesEspecificar: "",
      enfermedadesTrabajoFecha: "",
      enfermedadesTrabajoFechaDia: "",
      enfermedadesTrabajoFechaMes: "",
      enfermedadesTrabajoFechaAnio: "",
      enfermedadesTrabajoObservacion: "",
      enfermedadesComunes: "",
      tabaco: "",
      tabacoTiempoConsumo: "",
      tabacoCantidad: "",
      tabacoExconsumidor: "",
      tabacoTiempoAbstinencia: "",
      alcohol: "",
      alcoholTiempoConsumo: "",
      alcoholCantidad: "",
      alcoholExconsumidor: "",
      alcoholTiempoAbstinencia: "",
      otrasDrogas: "",
      otrasDrogasTiempoConsumo: "",
      otrasDrogasCantidad: "",
      otrasDrogasExconsumidor: "",
      otrasDrogasTiempoAbstinencia: "",
      actividadFisica: "",
      actividadFisicaCual: "",
      actividadFisicaTiempo: "",
      medicacion: "",
      medicacionCual: "",
      medicacionTiempo: "",
      areaRiesgoUno: "",
      actividadesRiesgoUno: "",
      riesgosMecanicos: {},
      riesgosFisicos: {},
      riesgosQuimicos: {},
      riesgosBiologicos: {},
      areaRiesgoDos: "",
      actividadesRiesgoDos: "",
      riesgosErgonomicos: {},
      riesgosPsocisociales: {},
      pa: "",
      temperatura: "",
      frecuenciaCardiaca: "",
      saturacionOxigeno: "",
      frecuenciaRespiratoria: "",
      peso: "",
      talla: "",
      imc: "",
      perimetroAbdominal: "",
      efr: makeEmptyEFR(),
      aptitud: "",
      fr: "",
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
      tipoObservacion: "",
      tipoLimitacion: "",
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
    if (fetchedRef.current && !idForm) return;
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

        let patientId: string | undefined;
        if (cedula || (formData && formData.cedula)) {
          const paciente = await loadPatientByCedulaWithFormStats(
            cedula || formData.cedula,
            "MSP-078",
            doctorId ?? "",
          );

          patientId =
            paciente?.id ?? paciente?.data?.id ?? paciente?.patient?.id;

          setIds({ patientId, doctorId });

          if (paciente) {
            setFormData((prev) => ({
              ...prev,
              nombres: paciente.nombres ?? "",
              apellidos: paciente.apellidos ?? "",
              cedula: paciente.cedula ?? "",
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
        } else {
          setIds({ patientId: undefined, doctorId });
        }
      } catch (e) {
        console.error("Error al resolver IDs:", e);
        setIds({});
      } finally {
        setResolviendoIds(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setField = (key: keyof MedicalRetiroFormData, value: any) => {
    setFormData((p) => ({ ...p, [key]: value }));
  };

  const handleSelectChange =
    (key: keyof MedicalRetiroFormData) => (value: string) => {
      setField(key, value);
    };

  const handleChange =
    (key: keyof MedicalRetiroFormData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setField(key, e.target.value);
    };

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
  const MSP_FORM_ID = "01b994f0-1ef7-4238-8d25-a24d5a6cf227";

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
                  Formulario de evaluación periódica
                </h1>
                <p className="text-sm text-gray-600 font-medium">
                  EMPRESA PÚBLICA - EMPRESA MUNICIPAL MERCADO MAYORISTA AMBATO
                  (EP-EMA)
                </p>
                <p className="text-xs text-gray-500">
                  SNS - MSP / Form. HCU 078 / 2019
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
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                    2. CODIGO CIIU
                  </Label>
                  <Input
                    value={formData.codigoCIIU}
                    onChange={handleChange("codigoCIIU")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    3. ESTABLECIMIENTO DE SALUD - EMPRESA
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
                    4. UNICÓDIGO
                  </Label>
                  <Input
                    value={formData.unicodigo}
                    onChange={handleChange("unicodigo")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label className="text-gray-700 font-medium">
                    5. APELLIDOS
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
                    6. NOMBRES
                  </Label>
                  <Input
                    value={formData.nombres}
                    onChange={handleChange("nombres")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    7. SEXO (F/M)
                  </Label>
                  <Select
                    value={formData.sexo}
                    onValueChange={(value) => setField("sexo", value)}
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
                    8. CÉDULA DE IDENTIDAD
                  </Label>
                  <Input
                    value={formData.cedula}
                    onChange={handleChange("cedula")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    9. FECHA DEL EXAMEN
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
                B. ANTECEDENTES PATOLÓGICOS
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">
                  1. ANTECEDENTES PERSONALES (INCLUIR ANTECEDENTES ALÉRGICOS,
                  QUIRÚRGICOS, PSICOLÓGICOS)
                </Label>
                <Textarea
                  value={formData.antecedentesPersonales}
                  onChange={handleChange("antecedentesPersonales")}
                  className="border-gray-300 focus:border-green-500 min-h-24"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">
                  2. ANTECEDENTES FAMILIARES (DETALLAR EL PARENTESCO)
                </Label>
                <Textarea
                  value={formData.antecedentesFamiliares}
                  onChange={handleChange("antecedentesFamiliares")}
                  className="border-gray-300 focus:border-green-500 min-h-24"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">
                  3. ACCIDENTES DE TRABAJO (DESCRIPCIÓN)
                </Label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    FUE REPORTADO AL INSTITUTO DE SEGURIDAD SOCIAL
                    CORRESPONDIENTE
                  </Label>
                  <Select
                    value={formData.accidentesTrabajo}
                    onValueChange={(value) =>
                      setField("accidentesTrabajo", value)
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
                    value={formData.accidentesTrabajoEspecificar}
                    onChange={handleChange("accidentesTrabajoEspecificar")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">FECHA</Label>
                  <Input
                    type="date"
                    value={formData.accidentesTrabajoFecha}
                    onChange={handleChange("accidentesTrabajoFecha")}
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
                  value={formData.accidentesTrabajoObservacion}
                  onChange={handleChange("accidentesTrabajoObservacion")}
                  className="border-gray-300 focus:border-green-500 min-h-20"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">
                  4. ENFERMEDADES PROFESIONALES U OCUPACIONALES (INCLUIR CODIGO
                  OIT)
                </Label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    FUE REPORTADO AL INSTITUTO DE SEGURIDAD SOCIAL
                    CORRESPONDIENTE
                  </Label>
                  <Select
                    value={formData.enfermedades}
                    onValueChange={(value) => setField("enfermedades", value)}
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
                    value={formData.enfermedadesEspecificar}
                    onChange={handleChange("enfermedadesEspecificar")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">FECHA</Label>
                  <Input
                    type="date"
                    value={formData.enfermedadesTrabajoFecha}
                    onChange={handleChange("enfermedadesTrabajoFecha")}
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
                  value={formData.enfermedadesTrabajoObservacion}
                  onChange={handleChange("enfermedadesTrabajoObservacion")}
                  className="border-gray-300 focus:border-green-500 min-h-20"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">
                  5. ENFERMEDADES COMUNES DE IMPORTANCIA PARA EL CARGO A OCUPAR
                  (INCLUIR CÓDIGO CIE)
                </Label>
                <Textarea
                  value={formData.enfermedadesComunes}
                  onChange={handleChange("enfermedadesComunes")}
                  className="border-gray-300 focus:border-green-500 min-h-24"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200">
              <CardTitle className="text-green-800">
                C. HABITOS TÓXICOS / ESTILO DE VIDA
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">
                  1. HÁBITOS TÓXICOS
                </Label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">TABACO</Label>
                  <Select
                    value={formData.tabaco}
                    onValueChange={(value) => setField("tabaco", value)}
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
                    Tiempo de consumo
                  </Label>
                  <Input
                    value={formData.tabacoTiempoConsumo}
                    onChange={handleChange("tabacoTiempoConsumo")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">Cantidad</Label>
                  <Input
                    value={formData.tabacoCantidad}
                    onChange={handleChange("tabacoCantidad")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    Ex consumidor
                  </Label>
                  <Select
                    value={formData.tabacoExconsumidor}
                    onValueChange={(value) =>
                      setField("tabacoExconsumidor", value)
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
                    Tiempo de abstinencia
                  </Label>
                  <Input
                    value={formData.tabacoTiempoAbstinencia}
                    onChange={handleChange("tabacoTiempoAbstinencia")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mt-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">ALCOHOL</Label>
                  <Select
                    value={formData.alcohol}
                    onValueChange={(value) => setField("alcohol", value)}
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
                    Tiempo de consumo
                  </Label>
                  <Input
                    value={formData.alcoholTiempoConsumo}
                    onChange={handleChange("alcoholTiempoConsumo")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">Cantidad</Label>
                  <Input
                    value={formData.alcoholCantidad}
                    onChange={handleChange("alcoholCantidad")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    Ex consumidor
                  </Label>
                  <Select
                    value={formData.alcoholExconsumidor}
                    onValueChange={(value) =>
                      setField("alcoholExconsumidor", value)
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
                    Tiempo de abstinencia
                  </Label>
                  <Input
                    value={formData.alcoholTiempoAbstinencia}
                    onChange={handleChange("alcoholTiempoAbstinencia")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mt-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    OTRAS DROGAS
                  </Label>
                  <Select
                    value={formData.otrasDrogas}
                    onValueChange={(value) => setField("otrasDrogas", value)}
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
                    Tiempo de consumo
                  </Label>
                  <Input
                    value={formData.otrasDrogasTiempoConsumo}
                    onChange={handleChange("otrasDrogasTiempoConsumo")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">Cantidad</Label>
                  <Input
                    value={formData.otrasDrogasCantidad}
                    onChange={handleChange("otrasDrogasCantidad")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    Ex consumidor
                  </Label>
                  <Select
                    value={formData.otrasDrogasExconsumidor}
                    onValueChange={(value) =>
                      setField("otrasDrogasExconsumidor", value)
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
                    Tiempo de abstinencia
                  </Label>
                  <Input
                    value={formData.otrasDrogasTiempoAbstinencia}
                    onChange={handleChange("otrasDrogasTiempoAbstinencia")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
              </div>

              <div className="space-y-2 mt-6">
                <Label className="text-gray-700 font-medium">
                  6. ESTILO DE VIDA
                </Label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    Actividad Física
                  </Label>
                  <Select
                    value={formData.actividadFisica}
                    onValueChange={(value) =>
                      setField("actividadFisica", value)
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
                  <Label className="text-gray-700 font-medium">¿Cuál?</Label>
                  <Input
                    value={formData.actividadFisicaCual}
                    onChange={handleChange("actividadFisicaCual")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    Tiempo / Cantidad
                  </Label>
                  <Input
                    value={formData.actividadFisicaTiempo}
                    onChange={handleChange("actividadFisicaTiempo")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    Medicación habitual
                  </Label>
                  <Select
                    value={formData.medicacion}
                    onValueChange={(value) => setField("medicacion", value)}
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
                  <Label className="text-gray-700 font-medium">¿Cuál?</Label>
                  <Input
                    value={formData.medicacionCual}
                    onChange={handleChange("medicacionCual")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-gray-700 font-medium">
                    Tiempo / Cantidad
                  </Label>
                  <Input
                    value={formData.medicacionTiempo}
                    onChange={handleChange("medicacionTiempo")}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200">
              <CardTitle className="text-green-800">
                D. RIESGOS IDENTIFICADOS
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">1. ÁREA</Label>
                <Input
                  value={formData.areaRiesgoUno}
                  onChange={handleChange("areaRiesgoUno")}
                  className="border-gray-300 focus:border-green-500"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">
                  2. ACTIVIDADES
                </Label>
                <Textarea
                  value={formData.actividadesRiesgoUno}
                  onChange={handleChange("actividadesRiesgoUno")}
                  className="border-gray-300 focus:border-green-500 min-h-24"
                />
              </div>

              <p className="text-sm text-gray-600">
                Seleccione los factores de riesgo que apliquen.
              </p>

              <div>
                <h3 className="text-gray-800 font-semibold mb-2">
                  Riesgos Mecánicos
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {[
                    "Atrapamiento en instalaciones",
                    "Atrapamiento por o entre objetos",
                    "Atrapamiento por vuelco de maquinaria o vehículos",
                    "Atropello o  golpes por vehículos",
                    "Caída de objetos",
                    "Caídas de personas al mismo  nivel",
                    "Choque contra objetos inmóviles",
                    "Choque contra objetos móviles",
                    "Proyección de fragmentos o partículas",
                    "Golpes/cortes por objetos y/o herramientas",
                    "Pisada sobre objetos",
                    "Caídas de personas a distinto nivel",
                    "Manejo de productos inflamables",
                    "Manejo de Explosivos",
                    "Desplome o derrumbamiento",
                    "Agresión física",
                  ].map((riesgo) => (
                    <div
                      key={riesgo}
                      className="border border-gray-200 rounded-md p-3 bg-white/80"
                    >
                      <div className="flex items-center justify-between">
                        <label className="flex items-center gap-2 text-gray-700 text-sm">
                          <input
                            type="checkbox"
                            checked={
                              formData.riesgosMecanicos?.[riesgo]?.checked ||
                              false
                            }
                            onChange={(e) =>
                              setField("riesgosMecanicos", {
                                ...formData.riesgosMecanicos,
                                [riesgo]: {
                                  ...formData.riesgosMecanicos?.[riesgo],
                                  checked: e.target.checked,
                                  detalle: e.target.checked
                                    ? formData.riesgosMecanicos?.[riesgo]
                                        ?.detalle || ""
                                    : "",
                                },
                              })
                            }
                          />
                          {riesgo}
                        </label>
                      </div>

                      {formData.riesgosMecanicos?.[riesgo]?.checked &&
                        riesgo === "Otros (especificar)" && (
                          <Input
                            type="text"
                            placeholder="Detalle..."
                            value={
                              formData.riesgosMecanicos?.[riesgo]?.detalle || ""
                            }
                            onChange={(e) =>
                              setField("riesgosMecanicos", {
                                ...formData.riesgosMecanicos,
                                [riesgo]: {
                                  ...formData.riesgosMecanicos?.[riesgo],
                                  detalle: e.target.value,
                                },
                              })
                            }
                            className="mt-2 border-gray-300 focus:border-green-500"
                          />
                        )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-gray-800 font-semibold mb-2">Físico</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {[
                    "Temperaturas extremas (Calor)",
                    "Temperaturas extremas (Frío)",
                    "Contactos térmicos",
                    "Eléctricos directos",
                    "Eléctricos indirectos",
                    "Rad. ionizantes",
                    "Rad. no ionizante",
                    "Ruido",
                    "Vibraciones",
                    "Presiones altas",
                    "Iluminación",
                    "Humedad",
                    "Ventilación",
                    "Otros F.",
                  ].map((riesgo) => (
                    <div
                      key={riesgo}
                      className="border border-gray-200 rounded-md p-3 bg-white/80"
                    >
                      <div className="flex items-center justify-between">
                        <label className="flex items-center gap-2 text-gray-700 text-sm">
                          <input
                            type="checkbox"
                            checked={
                              formData.riesgosFisicos?.[riesgo]?.checked ||
                              false
                            }
                            onChange={(e) =>
                              setField("riesgosFisicos", {
                                ...formData.riesgosFisicos,
                                [riesgo]: {
                                  ...formData.riesgosFisicos?.[riesgo],
                                  checked: e.target.checked,
                                  detalle: e.target.checked
                                    ? formData.riesgosFisicos?.[riesgo]
                                        ?.detalle || ""
                                    : "",
                                },
                              })
                            }
                          />
                          {riesgo}
                        </label>
                      </div>

                      {formData.riesgosFisicos?.[riesgo]?.checked &&
                        riesgo === "Otros (especificar)" && (
                          <Input
                            type="text"
                            placeholder="Detalle..."
                            value={
                              formData.riesgosFisicos?.[riesgo]?.detalle || ""
                            }
                            onChange={(e) =>
                              setField("riesgosFisicos", {
                                ...formData.riesgosFisicos,
                                [riesgo]: {
                                  ...formData.riesgosFisicos?.[riesgo],
                                  detalle: e.target.value,
                                },
                              })
                            }
                            className="mt-2 border-gray-300 focus:border-green-500"
                          />
                        )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-gray-800 font-semibold mb-2">Químico</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {[
                    "Gases y vapores",
                    "Aerosoles sólidos",
                    "Aerosoles líquidos",
                    "Exposición a sustancias nocivas o tóxicas",
                    "Contactos con sustancias cáusticas y/o corrosivas",
                    "Material particulado",
                    "Nieblas",
                    "Humus",
                    "Otros Q.",
                  ].map((riesgo) => (
                    <div
                      key={riesgo}
                      className="border border-gray-200 rounded-md p-3 bg-white/80"
                    >
                      <div className="flex items-center justify-between">
                        <label className="flex items-center gap-2 text-gray-700 text-sm">
                          <input
                            type="checkbox"
                            checked={
                              formData.riesgosQuimicos?.[riesgo]?.checked ||
                              false
                            }
                            onChange={(e) =>
                              setField("riesgosQuimicos", {
                                ...formData.riesgosQuimicos,
                                [riesgo]: {
                                  ...formData.riesgosQuimicos?.[riesgo],
                                  checked: e.target.checked,
                                  detalle: e.target.checked
                                    ? formData.riesgosQuimicos?.[riesgo]
                                        ?.detalle || ""
                                    : "",
                                },
                              })
                            }
                          />
                          {riesgo}
                        </label>
                      </div>

                      {formData.riesgosQuimicos?.[riesgo]?.checked &&
                        riesgo === "Otros (especificar)" && (
                          <Input
                            type="text"
                            placeholder="Detalle..."
                            value={
                              formData.riesgosQuimicos?.[riesgo]?.detalle || ""
                            }
                            onChange={(e) =>
                              setField("riesgosQuimicos", {
                                ...formData.riesgosQuimicos,
                                [riesgo]: {
                                  ...formData.riesgosQuimicos?.[riesgo],
                                  detalle: e.target.value,
                                },
                              })
                            }
                            className="mt-2 border-gray-300 focus:border-green-500"
                          />
                        )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-gray-800 font-semibold mb-2">Biológico</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {[
                    "Exposición a virus",
                    "Exposición a bacterias",
                    "Parásitos",
                    "Exposición a hongos",
                    "Exposición a derivados orgánicos",
                    "Exposición a vectores",
                    "Exposición a animales selváticos: tarántulas, serpientes",
                    "Exposición a alimentos contaminados",
                    "Otros B.",
                  ].map((riesgo) => (
                    <div
                      key={riesgo}
                      className="border border-gray-200 rounded-md p-3 bg-white/80"
                    >
                      <div className="flex items-center justify-between">
                        <label className="flex items-center gap-2 text-gray-700 text-sm">
                          <input
                            type="checkbox"
                            checked={
                              formData.riesgosBiologicos?.[riesgo]?.checked ||
                              false
                            }
                            onChange={(e) =>
                              setField("riesgosBiologicos", {
                                ...formData.riesgosBiologicos,
                                [riesgo]: {
                                  ...formData.riesgosBiologicos?.[riesgo],
                                  checked: e.target.checked,
                                  detalle: e.target.checked
                                    ? formData.riesgosBiologicos?.[riesgo]
                                        ?.detalle || ""
                                    : "",
                                },
                              })
                            }
                          />
                          {riesgo}
                        </label>
                      </div>

                      {formData.riesgosBiologicos?.[riesgo]?.checked &&
                        riesgo === "Otros (especificar)" && (
                          <Input
                            type="text"
                            placeholder="Detalle..."
                            value={
                              formData.riesgosBiologicos?.[riesgo]?.detalle ||
                              ""
                            }
                            onChange={(e) =>
                              setField("riesgosBiologicos", {
                                ...formData.riesgosBiologicos,
                                [riesgo]: {
                                  ...formData.riesgosBiologicos?.[riesgo],
                                  detalle: e.target.value,
                                },
                              })
                            }
                            className="mt-2 border-gray-300 focus:border-green-500"
                          />
                        )}
                    </div>
                  ))}
                </div>
              </div>

              <h3 className="text-base font-semibold text-green-700">
                CONDUCIR EL CAMION Y CAMIONETAS
              </h3>

              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">1. ÁREA</Label>
                <Input
                  value={formData.areaRiesgoDos}
                  onChange={handleChange("areaRiesgoDos")}
                  className="border-gray-300 focus:border-green-500"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-gray-700 font-medium">
                  2. ACTIVIDADES
                </Label>
                <Textarea
                  value={formData.actividadesRiesgoDos}
                  onChange={handleChange("actividadesRiesgoDos")}
                  className="border-gray-300 focus:border-green-500 min-h-24"
                />
              </div>

              <div>
                <h3 className="text-gray-800 font-semibold mb-2">ERGONÓMICO</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {[
                    "Diseño del puesto de trabajo",
                    "Sobre esfuerzo físico/sobre tensión",
                    "Sobrecarga física",
                    "Manejo manual de cargas",
                    "Posturas forzadas",
                    "Movimientos repetitivos",
                    "Disconfort acústico",
                    "Disconfort térmico",
                    "Disconfort lumínico",
                    "Otros E.",
                  ].map((riesgo) => (
                    <div
                      key={riesgo}
                      className="border border-gray-200 rounded-md p-3 bg-white/80"
                    >
                      <div className="flex items-center justify-between">
                        <label className="flex items-center gap-2 text-gray-700 text-sm">
                          <input
                            type="checkbox"
                            checked={
                              formData.riesgosErgonomicos?.[riesgo]?.checked ||
                              false
                            }
                            onChange={(e) =>
                              setField("riesgosErgonomicos", {
                                ...formData.riesgosErgonomicos,
                                [riesgo]: {
                                  ...formData.riesgosErgonomicos?.[riesgo],
                                  checked: e.target.checked,
                                  detalle: e.target.checked
                                    ? formData.riesgosErgonomicos?.[riesgo]
                                        ?.detalle || ""
                                    : "",
                                },
                              })
                            }
                          />
                          {riesgo}
                        </label>
                      </div>

                      {formData.riesgosErgonomicos?.[riesgo]?.checked &&
                        riesgo === "Otros (especificar)" && (
                          <Input
                            type="text"
                            placeholder="Detalle..."
                            value={
                              formData.riesgosErgonomicos?.[riesgo]?.detalle ||
                              ""
                            }
                            onChange={(e) =>
                              setField("riesgosErgonomicos", {
                                ...formData.riesgosErgonomicos,
                                [riesgo]: {
                                  ...formData.riesgosErgonomicos?.[riesgo],
                                  detalle: e.target.value,
                                },
                              })
                            }
                            className="mt-2 border-gray-300 focus:border-green-500"
                          />
                        )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-gray-800 font-semibold mb-2">
                  PSICOSOCIAL
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {[
                    "Carga mental",
                    "Atención al público",
                    "Monotonías",
                    "Sobrecarga laboral",
                    "Autonomía",
                    "Turnos rotativos",
                    "Relaciones interpersonales",
                    "Acoso laboral",
                    "Organización del trabajo",
                    "Distribución del trabajo",
                    "Alta responsabilidad",
                    "Otros P.",
                  ].map((riesgo) => (
                    <div
                      key={riesgo}
                      className="border border-gray-200 rounded-md p-3 bg-white/80"
                    >
                      <div className="flex items-center justify-between">
                        <label className="flex items-center gap-2 text-gray-700 text-sm">
                          <input
                            type="checkbox"
                            checked={
                              formData.riesgosPsicosociales?.[riesgo]
                                ?.checked || false
                            }
                            onChange={(e) =>
                              setField("riesgosPsicosociales", {
                                ...formData.riesgosPsicosociales,
                                [riesgo]: {
                                  ...formData.riesgosPsicosociales?.[riesgo],
                                  checked: e.target.checked,
                                  detalle: e.target.checked
                                    ? formData.riesgosPsicosociales?.[riesgo]
                                        ?.detalle || ""
                                    : "",
                                },
                              })
                            }
                          />
                          {riesgo}
                        </label>
                      </div>

                      {formData.riesgosPsicosociales?.[riesgo]?.checked &&
                        riesgo === "Otros (especificar)" && (
                          <Input
                            type="text"
                            placeholder="Detalle..."
                            value={
                              formData.riesgosPsicosociales?.[riesgo]
                                ?.detalle || ""
                            }
                            onChange={(e) =>
                              setField("riesgosPsicosociales", {
                                ...formData.riesgosPsicosociales,
                                [riesgo]: {
                                  ...formData.riesgosPsicosociales?.[riesgo],
                                  detalle: e.target.value,
                                },
                              })
                            }
                            className="mt-2 border-gray-300 focus:border-green-500"
                          />
                        )}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200">
              <CardTitle className="text-green-800">
                E. SIGNOS VITALES Y ANTROPOMETRÍA
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              {/* Primera fila de signos vitales */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* 1. PRESIÓN ARTERIAL */}
                <div>
                  <Label className="text-sm font-medium">
                    1. PRESIÓN ARTERIAL
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Normal: 90-129 / 60-79 mmHg
                    </span>
                  </Label>
                  <Input
                    placeholder="120/80"
                    value={formData.pa}
                    onChange={(e) =>
                      setFormData({ ...formData, pa: e.target.value })
                    }
                    className={
                      analizarTensionArterial(formData.pa)?.nivel ===
                        "crítico" ||
                      analizarTensionArterial(formData.pa)?.nivel === "alto"
                        ? "border-red-400 focus:border-red-500"
                        : analizarTensionArterial(formData.pa)?.nivel ===
                            "elevado"
                          ? "border-yellow-400 focus:border-yellow-500"
                          : "border-gray-300 focus:border-green-500"
                    }
                  />
                </div>

                {/* 2. TEMPERATURA */}
                <div>
                  <Label className="text-sm font-medium">
                    2. TEMPERATURA (°C)
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Normal: 36.0-37.0°C
                    </span>
                  </Label>
                  <Input
                    placeholder="36.5"
                    value={formData.temperatura}
                    onChange={(e) =>
                      setFormData({ ...formData, temperatura: e.target.value })
                    }
                    className={
                      analizarTemperatura(formData.temperatura, "axilar")
                        ?.nivel === "alto" ||
                      analizarTemperatura(formData.temperatura, "axilar")
                        ?.nivel === "crítico"
                        ? "border-red-400 focus:border-red-500"
                        : analizarTemperatura(formData.temperatura, "axilar")
                              ?.nivel === "elevado"
                          ? "border-yellow-400 focus:border-yellow-500"
                          : "border-gray-300 focus:border-green-500"
                    }
                  />
                </div>

                {/* 3. FRECUENCIA CARDÍACA */}
                <div>
                  <Label className="text-sm font-medium">
                    3. FRECUENCIA CARDÍACA (LPM)
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Adulto: 60-100 lpm
                    </span>
                  </Label>
                  <Input
                    placeholder="75"
                    value={formData.frecuenciaCardiaca}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        frecuenciaCardiaca: e.target.value,
                      })
                    }
                    className={
                      analizarFrecuenciaCardiaca(
                        formData.frecuenciaCardiaca,
                        "30",
                      )?.nivel === "alto" ||
                      analizarFrecuenciaCardiaca(
                        formData.frecuenciaCardiaca,
                        "30",
                      )?.nivel === "bajo" ||
                      analizarFrecuenciaCardiaca(
                        formData.frecuenciaCardiaca,
                        "30",
                      )?.nivel === "crítico"
                        ? "border-red-400 focus:border-red-500"
                        : "border-gray-300 focus:border-green-500"
                    }
                  />
                </div>

                {/* 4. SATURACIÓN DE OXÍGENO */}
                <div>
                  <Label className="text-sm font-medium">
                    4. SATURACIÓN DE OXÍGENO (%)
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Normal: ≥ 95%
                    </span>
                  </Label>
                  <Input
                    placeholder="98"
                    value={formData.saturacionOxigeno}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        saturacionOxigeno: e.target.value,
                      })
                    }
                    className={
                      analizarSaturacionO2(formData.saturacionOxigeno)
                        ?.nivel === "crítico" ||
                      analizarSaturacionO2(formData.saturacionOxigeno)
                        ?.nivel === "bajo"
                        ? "border-red-400 focus:border-red-500"
                        : "border-gray-300 focus:border-green-500"
                    }
                  />
                </div>

                {/* 5. FRECUENCIA RESPIRATORIA */}
                <div>
                  <Label className="text-sm font-medium">
                    5. FRECUENCIA RESPIRATORIA
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Adulto: 12-20 rpm
                    </span>
                  </Label>
                  <Input
                    placeholder="16"
                    value={formData.frecuenciaRespiratoria}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        frecuenciaRespiratoria: e.target.value,
                      })
                    }
                    className={
                      analizarFrecuenciaRespiratoria(
                        formData.frecuenciaRespiratoria,
                        "30",
                      )?.nivel === "alto" ||
                      analizarFrecuenciaRespiratoria(
                        formData.frecuenciaRespiratoria,
                        "30",
                      )?.nivel === "bajo" ||
                      analizarFrecuenciaRespiratoria(
                        formData.frecuenciaRespiratoria,
                        "30",
                      )?.nivel === "crítico"
                        ? "border-red-400 focus:border-red-500"
                        : "border-gray-300 focus:border-green-500"
                    }
                  />
                </div>

                {/* 6. PESO */}
                <div>
                  <Label className="text-sm font-medium">
                    6. PESO (Kg)
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Para calcular IMC
                    </span>
                  </Label>
                  <Input
                    placeholder="70"
                    value={formData.peso}
                    onChange={(e) => {
                      const newPeso = e.target.value;
                      const imc = calcularYAnalizarIMC(newPeso, formData.talla);
                      setFormData({
                        ...formData,
                        peso: newPeso,
                        imc: imc?.valor || formData.imc,
                      });
                    }}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>

                {/* 7. TALLA */}
                <div>
                  <Label className="text-sm font-medium">
                    7. TALLA (m)
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Para calcular IMC
                    </span>
                  </Label>
                  <Input
                    placeholder="1.70"
                    value={formData.talla}
                    onChange={(e) => {
                      const newTalla = e.target.value;
                      const imc = calcularYAnalizarIMC(formData.peso, newTalla);
                      setFormData({
                        ...formData,
                        talla: newTalla,
                        imc: imc?.valor || formData.imc,
                      });
                    }}
                    className="border-gray-300 focus:border-green-500"
                  />
                </div>

                {/* 8. IMC */}
                <div>
                  <Label className="text-sm font-medium">
                    8. ÍNDICE DE MASA CORPORAL (I.M.C.)
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Normal: 18.5-24.9 kg/m²
                    </span>
                  </Label>
                  <Input
                    placeholder="Automático"
                    value={formData.imc}
                    readOnly
                    className={
                      calcularYAnalizarIMC(formData.peso, formData.talla)
                        ?.nivel === "anormal"
                        ? "bg-gray-100 border-orange-400"
                        : "bg-gray-100 border-gray-300"
                    }
                  />
                </div>

                {/* 9. PERÍMETRO ABDOMINAL */}
                <div>
                  <Label className="text-sm font-medium">
                    9. PERÍMETRO ABDOMINAL
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Hombres: &lt;94cm, Mujeres: &lt;80cm
                    </span>
                  </Label>
                  <Input
                    placeholder="85"
                    value={formData.perimetroAbdominal}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        perimetroAbdominal: e.target.value,
                      })
                    }
                    className={
                      analizarPerimetroAbdominal(
                        formData.perimetroAbdominal,
                        formData.sexo,
                      )?.nivel === "alto"
                        ? "border-red-400 focus:border-red-500"
                        : analizarPerimetroAbdominal(
                              formData.perimetroAbdominal,
                              formData.sexo,
                            )?.nivel === "elevado"
                          ? "border-yellow-400 focus:border-yellow-500"
                          : "border-gray-300 focus:border-green-500"
                    }
                  />
                </div>
              </div>

              {/* HALLAZGOS CLÍNICOS */}
              {(() => {
                const hallazgos = [];

                const paAnalisis = analizarTensionArterial(formData.pa);
                if (paAnalisis && paAnalisis.nivel !== "normal") {
                  let termino = "";
                  if (paAnalisis.nivel === "crítico")
                    termino = "Crisis hipertensiva";
                  else if (paAnalisis.nivel === "alto")
                    termino = "Hipertensión arterial";
                  else if (paAnalisis.nivel === "elevado")
                    termino = "Presión arterial elevada";
                  else if (paAnalisis.nivel === "bajo")
                    termino = "Hipotensión arterial";
                  hallazgos.push({
                    termino,
                    valor: `PA: ${formData.pa} mmHg`,
                    critico: paAnalisis.nivel === "crítico",
                  });
                }

                const tempAnalisis = analizarTemperatura(
                  formData.temperatura,
                  "axilar",
                );
                if (tempAnalisis && tempAnalisis.nivel !== "normal") {
                  let termino = "";
                  const tempNum = parseFloat(formData.temperatura);
                  if (tempAnalisis.nivel === "crítico" && tempNum >= 39)
                    termino = "Fiebre alta";
                  else if (tempAnalisis.nivel === "alto") termino = "Fiebre";
                  else if (tempAnalisis.nivel === "elevado")
                    termino = "Febrícula";
                  else if (tempAnalisis.nivel === "crítico" && tempNum < 35)
                    termino = "Hipotermia";
                  else if (tempAnalisis.nivel === "bajo")
                    termino = "Temperatura baja";
                  if (termino)
                    hallazgos.push({
                      termino,
                      valor: `T°: ${formData.temperatura} °C`,
                      critico: tempAnalisis.nivel === "crítico",
                    });
                }

                const fcAnalisis = analizarFrecuenciaCardiaca(
                  formData.frecuenciaCardiaca,
                  "30",
                );
                if (fcAnalisis && fcAnalisis.nivel !== "normal") {
                  let termino = "";
                  const fcNum = parseInt(formData.frecuenciaCardiaca);
                  if (fcAnalisis.nivel === "crítico" && fcNum > 100)
                    termino = "Taquicardia severa";
                  else if (fcAnalisis.nivel === "alto") termino = "Taquicardia";
                  else if (fcAnalisis.nivel === "crítico" && fcNum < 60)
                    termino = "Bradicardia severa";
                  else if (fcAnalisis.nivel === "bajo") termino = "Bradicardia";
                  else termino = "FC alterada";
                  hallazgos.push({
                    termino,
                    valor: `FC: ${formData.frecuenciaCardiaca} lpm`,
                    critico: fcAnalisis.nivel === "crítico",
                  });
                }

                const frAnalisis = analizarFrecuenciaRespiratoria(
                  formData.frecuenciaRespiratoria,
                  "30",
                );
                if (frAnalisis && frAnalisis.nivel !== "normal") {
                  let termino = "";
                  const frNum = parseInt(formData.frecuenciaRespiratoria);
                  if (frAnalisis.nivel === "crítico" && frNum > 20)
                    termino = "Taquipnea severa";
                  else if (frAnalisis.nivel === "alto") termino = "Taquipnea";
                  else if (frAnalisis.nivel === "crítico" && frNum < 12)
                    termino = "Bradipnea severa";
                  else if (frAnalisis.nivel === "bajo") termino = "Bradipnea";
                  if (termino)
                    hallazgos.push({
                      termino,
                      valor: `FR: ${formData.frecuenciaRespiratoria} rpm`,
                      critico: frAnalisis.nivel === "crítico",
                    });
                }

                const satAnalisis = analizarSaturacionO2(
                  formData.saturacionOxigeno,
                );
                if (satAnalisis && satAnalisis.nivel !== "normal") {
                  let termino = "";
                  if (satAnalisis.nivel === "crítico")
                    termino = "Hipoxemia severa";
                  else if (satAnalisis.nivel === "alto")
                    termino = "Hipoxemia moderada";
                  else if (satAnalisis.nivel === "elevado")
                    termino = "Hipoxemia leve";
                  if (termino)
                    hallazgos.push({
                      termino,
                      valor: `SpO₂: ${formData.saturacionOxigeno}%`,
                      critico: satAnalisis.nivel === "crítico",
                    });
                }

                const imcAnalisis = calcularYAnalizarIMC(
                  formData.peso,
                  formData.talla,
                );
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
                // Analizar Perímetro Abdominal
                const perimetroAnalisis = analizarPerimetroAbdominal(
                  formData.perimetroAbdominal,
                  formData.sexo,
                );
                if (perimetroAnalisis && perimetroAnalisis.nivel !== "normal") {
                  let termino = "";
                  const sexoTexto =
                    formData.sexo === "M"
                      ? "hombres"
                      : formData.sexo === "F"
                        ? "mujeres"
                        : "";
                  if (perimetroAnalisis.nivel === "alto") {
                    termino = sexoTexto
                      ? `Obesidad abdominal severa (${sexoTexto})`
                      : "Obesidad abdominal severa";
                  } else if (perimetroAnalisis.nivel === "elevado") {
                    termino = sexoTexto
                      ? `Obesidad abdominal (${sexoTexto})`
                      : "Obesidad abdominal";
                  }
                  if (termino) {
                    hallazgos.push({
                      termino,
                      valor: `Perímetro: ${formData.perimetroAbdominal} cm`,
                      critico: false,
                    });
                  }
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
            </CardContent>
          </Card>

          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200">
              <CardTitle className="text-green-800">
                F. RESULTADOS DE EXÁMENES (IMAGEN, LABORATORIO Y OTROS)
              </CardTitle>
            </CardHeader>

            <CardContent className="pt-6 space-y-6">
              <p className="text-sm text-gray-600">
                <b>CP</b> = Con evidencia de patología. <b>SP</b> = Sin
                evidencia de patología.
              </p>

              {Object.entries(REGIONES_EFR_CATEGORIZADAS).map(
                ([categoria, subregiones]) => (
                  <div key={categoria} className="space-y-2">
                    <h3 className="text-base font-semibold text-green-700">
                      {categoria}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                      {subregiones.map((region) => (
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
                                      formData.efr[region] === "CP" ? "" : "CP",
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
                                      formData.efr[region] === "SP" ? "" : "SP",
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
                  </div>
                ),
              )}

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
                G. RESULTADOS DE EXÁMENES GENERALES Y ESPECÍFICOS DE ACUERDO AL
                RIESGO Y CARGO (IMAGEN, LABORATORIO Y OTROS)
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

              {formData.examenes.length < 4 && (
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
                  value={formData.examenesObservaciones}
                  onChange={handleChange("examenesObservaciones")}
                  className="border-gray-300 focus:border-green-500 min-h-20"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200">
              <CardTitle className="text-green-800">H. DIAGNÓSTICO</CardTitle>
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
                  <MSP078DiagnosticRow
                    key={row.id}
                    descripcion={row.descripcion}
                    cie={row.cie}
                    oit={row.oit} // ✅ AGREGADO
                    presuntivo={row.presuntivo}
                    defInicial={row.defInicial}
                    defInicialCL={row.defInicialCL}
                    defControl={row.defControl}
                    onDescripcionChange={(value) => {
                      setFormData((prev) => ({
                        ...prev,
                        diagnosticos: prev.diagnosticos.map((d) =>
                          d.id === row.id ? { ...d, descripcion: value } : d,
                        ),
                      }));
                    }}
                    onCieChange={(value) => {
                      setFormData((prev) => ({
                        ...prev,
                        diagnosticos: prev.diagnosticos.map((d) =>
                          d.id === row.id ? { ...d, cie: value } : d,
                        ),
                      }));
                    }}
                    onOitChange={(value) => {
                      // ✅ AGREGADO
                      setFormData((prev) => ({
                        ...prev,
                        diagnosticos: prev.diagnosticos.map((d) =>
                          d.id === row.id ? { ...d, oit: value } : d,
                        ),
                      }));
                    }}
                    onPresuntivoChange={(value) => {
                      setFormData((prev) => ({
                        ...prev,
                        diagnosticos: prev.diagnosticos.map((d) =>
                          d.id === row.id ? { ...d, presuntivo: value } : d,
                        ),
                      }));
                    }}
                    onDefInicialChange={(value) => {
                      setFormData((prev) => ({
                        ...prev,
                        diagnosticos: prev.diagnosticos.map((d) =>
                          d.id === row.id ? { ...d, defInicial: value } : d,
                        ),
                      }));
                    }}
                    onDefInicialCLChange={(value) => {
                      setFormData((prev) => ({
                        ...prev,
                        diagnosticos: prev.diagnosticos.map((d) =>
                          d.id === row.id ? { ...d, defInicialCL: value } : d,
                        ),
                      }));
                    }}
                    onDefControlChange={(value) => {
                      setFormData((prev) => ({
                        ...prev,
                        diagnosticos: prev.diagnosticos.map((d) =>
                          d.id === row.id ? { ...d, defControl: value } : d,
                        ),
                      }));
                    }}
                    onRemove={() => removeDiagnostico(row.id)}
                  />
                ))}
              </div>

              {formData.diagnosticos.length < 4 && (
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
              <p className="text-sm text-gray-600 italic mt-4">
                CERTIFICO QUE LO ANTERIORMENTE EXPRESADO EN RELACIÓN A MI ESTADO
                DE SALUD ES VERDAD. SE ME HA INFORMADO LAS MEDIDAS PREVENTIVAS A
                TOMAR PARA DISMINUÍR O MITIGAR LOS RIESGOS RELACIONADOS CON MI
                ACTIVIDAD LABORAL
              </p>
            </CardContent>
          </Card>

          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200">
              <CardTitle className="text-green-800">
                I. DATOS DEL PROFESIONAL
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
                  <Label className="text-gray-700 font-medium">5. FIRMA</Label>
                  <div className="border-2 border-dashed border-gray-300 h-28 rounded-md flex items-center justify-center text-gray-400">
                    Espacio para firma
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
              className="bg-blue-700 hover:bg-blue-600 text-white px-8 py-3 shadow-md"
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
