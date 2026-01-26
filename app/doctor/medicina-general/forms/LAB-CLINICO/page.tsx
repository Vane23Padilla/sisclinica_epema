"use client";

import { useRef, useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FileText, Save, Download, Ban, Loader2 } from "lucide-react";
import ExcelJS from "exceljs";
import { toast } from "sonner";
import { useSearchParams, useParams } from "next/navigation";
import { useCompleteForms } from "@/src/presentation/hooks/useCompleteForms";
import { usePatients } from "@/src/presentation/hooks/usePatients";
import { useAuth } from "@/src/presentation/hooks/useAuth";
import { Toaster } from "@/components/ui/sonner";
import { useRouter as Rout } from "next/navigation";

interface LaboratoryFormData {
  horasCurvaToleranciaInput: string;
  tipoCultivoAntibiogramaInput: string;
  diasBaarInput: string;
  diasCoproparasitarioInput: string;
  tipoMuestraBacteriologiaInput: string;
  diasZiehlNeelsenInput: string;
  numero: string;

  patientName: string;
  age: string;
  patientPhone: string;
  date: string;
  doctor: string;
  doctorPhone: string;
  clinic: string;
  clinicPhone: string;

  biometriaHematica: boolean;
  eritrosedimentacion: boolean;
  hematocritoHemoglobina: boolean;
  plaquetasHematologia: boolean;
  reticulocitos: boolean;
  grupoSanguineoFactorRh: boolean;
  coombsDirecto: boolean;
  coombsIndirecto: boolean;
  celulasLE: boolean;
  hematozoario: boolean;

  tiempoCoagulacion: boolean;
  tiempoSangria: boolean;
  plaquetasCoagulacion: boolean;
  tp: boolean;
  ttp: boolean;
  inr: boolean;
  tiempoTrombina: boolean;
  fibrinogeno: boolean;
  dimeroD: boolean;

  glucosaAyunas: boolean;
  hemoglobinaGlicosilada: boolean;
  glucosaPP: boolean;
  curvaToleranciaGlucosa: boolean;
  horasCurvaTolerancia: string;
  testSullivan: boolean;
  urea: boolean;
  bun: boolean;
  creatinina: boolean;
  acidoUrico: boolean;
  colesterol: boolean;
  hdlColesterol: boolean;
  ldlColesterol: boolean;
  trigliceridos: boolean;
  lipidosTotales: boolean;
  tgoAst: boolean;
  tgpAlt: boolean;
  gammaGT: boolean;
  bilirrubinasTotal: boolean;
  bilirrubinasDirecta: boolean;
  bilirrubinasIndirecta: boolean;
  proteinasTotales: boolean;
  albumina: boolean;
  globulina: boolean;
  amilasa: boolean;
  lipasa: boolean;
  fosfatasaAlcalina: boolean;
  fosfatasaAcida: boolean;
  fosfatasaAcidaProstatica: boolean;
  ldh: boolean;
  electrolitosNaKCl: boolean;
  electrolitosNaKClCa: boolean;
  calcioTotal: boolean;
  calcioIonico: boolean;
  fosforo: boolean;
  magnesio: boolean;
  cpk: boolean;
  ckMb: boolean;
  troponinaI: boolean;
  hierroSerico: boolean;
  ferritina: boolean;
  transferrina: boolean;
  fructosamina: boolean;
  peptidoC: boolean;
  vitaminaD: boolean;

  aglutinacionesFebriles: boolean;
  astoCuantitativo: boolean;
  frLatexCuantitativo: boolean;
  pcrCuantitativo: boolean;
  pcrUltrasensible: boolean;
  factorReumatoideoIgM: boolean;
  procalcitonina: boolean;
  vdrl: boolean;
  ftaAbs: boolean;
  hiv12: boolean;
  hiv12P24Ag: boolean;

  t3: boolean;
  t4: boolean;
  tsh: boolean;
  t3Libre: boolean;
  t4Libre: boolean;
  lh: boolean;
  fsh: boolean;
  estradiol: boolean;
  prolactina: boolean;
  progesterona: boolean;
  testosteronaTotal: boolean;
  testosteronaLibre: boolean;
  dheas: boolean;
  bHcgCualitativa: boolean;
  bHcgCuantitativa: boolean;
  cortisolAM: boolean;
  cortisolPM: boolean;
  acth: boolean;
  hgh: boolean;
  igf1: boolean;
  igfbp3: boolean;
  insulina: boolean;
  insulinaPP: boolean;
  indiceHoma: boolean;
  parathormona: boolean;

  psaTotal: boolean;
  psaLibre: boolean;
  tiroglobulina: boolean;
  afp: boolean;
  cea: boolean;
  ca125: boolean;
  ca153: boolean;
  ca199: boolean;
  ca724: boolean;
  cyfra: boolean;
  he4: boolean;
  b2Microglobulina: boolean;

  hPylori: boolean;
  hPyloriIgG: boolean;
  hPyloriIgM: boolean;
  acAntiAtg: boolean;
  acAntiTpo: boolean;
  acAntiReceptorTsh: boolean;
  igE: boolean;
  igG: boolean;
  igA: boolean;
  igM: boolean;
  anca: boolean;
  ana: boolean;
  acAntiDnads: boolean;
  acAntiCcp: boolean;
  c3: boolean;
  c4: boolean;

  torch: boolean;
  torchIgG: boolean;
  torchIgM: boolean;
  toxoplasma: boolean;
  toxoplasmaIgG: boolean;
  toxoplasmaIgM: boolean;
  rubeola: boolean;
  rubeolaIgG: boolean;
  rubeolaIgM: boolean;
  citomegalovirus: boolean;
  citomegalovirusIgG: boolean;
  citomegalovirusIgM: boolean;
  herpesI: boolean;
  herpesIIgG: boolean;
  herpesIIgM: boolean;
  herpesII: boolean;
  herpesIIIIgG: boolean;
  herpesIIIIgM: boolean;
  mononucleosis: boolean;
  epsteinBarr: boolean;
  epsteinBarrIgG: boolean;
  epsteinBarrIgM: boolean;
  acAntiMycobacterium: boolean;
  hepatitisA: boolean;
  hepatitisAIgG: boolean;
  hepatitisAIgM: boolean;
  hepatitisBHbsAg: boolean;
  hepatitisC: boolean;

  elementalMicroscopico: boolean;
  gramGotaFresca: boolean;
  cultivoAntibiograma: boolean;
  tipoCultivoAntibiograma: string;
  microalbuminuria: boolean;
  proteinogramaCreatinina: boolean;
  baar: boolean;
  diasBaar: string;
  panelDrogas: boolean;

  coproparasitario: boolean;
  coproparasitarioSeriado: boolean;
  diasCoproparasitario: string;
  sangreOculta: boolean;
  pmn: boolean;
  rotavirus: boolean;
  adenovirus: boolean;
  helicobacterPyloriAntigeno: boolean;
  azucaresReductores: boolean;
  agGiardiaLamblia: boolean;
  coprocultivo: boolean;
  calprotectina: boolean;

  muestraBacteriologia: boolean;
  tipoMuestraBacteriologia: string;
  gram: boolean;
  fresco: boolean;
  koh: boolean;
  ziehlNeelsen: boolean;
  diasZiehlNeelsen: string;
  hemocultivo: boolean;
  cultivoAntibiogramaBacteriologia: boolean;

  papTest: boolean;
  espermograma: boolean;
  eosinofilosMocoNasal: boolean;
  covidAntigeno: boolean;
  covidIgG: boolean;
  covidIgM: boolean;
}

export default function LaboratoryForm() {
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
  const [cedulaInit] = useState<string>(
    () => searchParams?.get("cedula") || (params as any)?.cedula || "",
  );
  const resolvedOnceRef = useRef(false);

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

  const [formData, setFormData] = useState<LaboratoryFormData>(() => {
    const defaultData = {
      horasCurvaToleranciaInput: "",
      tipoCultivoAntibiogramaInput: "",
      diasBaarInput: "",
      diasCoproparasitarioInput: "",
      tipoMuestraBacteriologiaInput: "",
      diasZiehlNeelsenInput: "",
      numero: "",

      patientName: "",
      age: "",
      patientPhone: "",
      date: "",
      doctor: "Martha Lorena Núñez Balladares",
      doctorPhone: "0960028708",
      clinic: "Departamento Médico EP-EMA",
      clinicPhone: "032406940",

      biometriaHematica: false,
      eritrosedimentacion: false,
      hematocritoHemoglobina: false,
      plaquetasHematologia: false,
      reticulocitos: false,
      grupoSanguineoFactorRh: false,
      coombsDirecto: false,
      coombsIndirecto: false,
      celulasLE: false,
      hematozoario: false,

      tiempoCoagulacion: false,
      tiempoSangria: false,
      plaquetasCoagulacion: false,
      tp: false,
      ttp: false,
      inr: false,
      tiempoTrombina: false,
      fibrinogeno: false,
      dimeroD: false,

      glucosaAyunas: false,
      hemoglobinaGlicosilada: false,
      glucosaPP: false,
      curvaToleranciaGlucosa: false,
      horasCurvaTolerancia: "",
      testSullivan: false,
      urea: false,
      bun: false,
      creatinina: false,
      acidoUrico: false,
      colesterol: false,
      hdlColesterol: false,
      ldlColesterol: false,
      trigliceridos: false,
      lipidosTotales: false,
      tgoAst: false,
      tgpAlt: false,
      gammaGT: false,
      bilirrubinasTotal: false,
      bilirrubinasDirecta: false,
      bilirrubinasIndirecta: false,
      proteinasTotales: false,
      albumina: false,
      globulina: false,
      amilasa: false,
      lipasa: false,
      fosfatasaAlcalina: false,
      fosfatasaAcida: false,
      fosfatasaAcidaProstatica: false,
      ldh: false,
      electrolitosNaKCl: false,
      electrolitosNaKClCa: false,
      calcioTotal: false,
      calcioIonico: false,
      fosforo: false,
      magnesio: false,
      cpk: false,
      ckMb: false,
      troponinaI: false,
      hierroSerico: false,
      ferritina: false,
      transferrina: false,
      fructosamina: false,
      peptidoC: false,
      vitaminaD: false,

      aglutinacionesFebriles: false,
      astoCuantitativo: false,
      frLatexCuantitativo: false,
      pcrCuantitativo: false,
      pcrUltrasensible: false,
      factorReumatoideoIgM: false,
      procalcitonina: false,
      vdrl: false,
      ftaAbs: false,
      hiv12: false,
      hiv12P24Ag: false,

      t3: false,
      t4: false,
      tsh: false,
      t3Libre: false,
      t4Libre: false,
      lh: false,
      fsh: false,
      estradiol: false,
      prolactina: false,
      progesterona: false,
      testosteronaTotal: false,
      testosteronaLibre: false,
      dheas: false,
      bHcgCualitativa: false,
      bHcgCuantitativa: false,
      cortisolAM: false,
      cortisolPM: false,
      acth: false,
      hgh: false,
      igf1: false,
      igfbp3: false,
      insulina: false,
      insulinaPP: false,
      indiceHoma: false,
      parathormona: false,

      psaTotal: false,
      psaLibre: false,
      tiroglobulina: false,
      afp: false,
      cea: false,
      ca125: false,
      ca153: false,
      ca199: false,
      ca724: false,
      cyfra: false,
      he4: false,
      b2Microglobulina: false,

      hPylori: false,
      hPyloriIgG: false,
      hPyloriIgM: false,
      acAntiAtg: false,
      acAntiTpo: false,
      acAntiReceptorTsh: false,
      igE: false,
      igG: false,
      igA: false,
      igM: false,
      anca: false,
      ana: false,
      acAntiDnads: false,
      acAntiCcp: false,
      c3: false,
      c4: false,

      torch: false,
      torchIgG: false,
      torchIgM: false,
      toxoplasma: false,
      toxoplasmaIgG: false,
      toxoplasmaIgM: false,
      rubeola: false,
      rubeolaIgG: false,
      rubeolaIgM: false,
      citomegalovirus: false,
      citomegalovirusIgG: false,
      citomegalovirusIgM: false,
      herpesI: false,
      herpesIIgG: false,
      herpesIIgM: false,
      herpesII: false,
      herpesIIIIgG: false,
      herpesIIIIgM: false,
      mononucleosis: false,
      epsteinBarr: false,
      epsteinBarrIgG: false,
      epsteinBarrIgM: false,
      acAntiMycobacterium: false,
      hepatitisA: false,
      hepatitisAIgG: false,
      hepatitisAIgM: false,
      hepatitisBHbsAg: false,
      hepatitisC: false,

      elementalMicroscopico: false,
      gramGotaFresca: false,
      cultivoAntibiograma: false,
      tipoCultivoAntibiograma: "",
      microalbuminuria: false,
      proteinogramaCreatinina: false,
      baar: false,
      diasBaar: "",
      panelDrogas: false,

      coproparasitario: false,
      coproparasitarioSeriado: false,
      diasCoproparasitario: "",
      sangreOculta: false,
      pmn: false,
      rotavirus: false,
      adenovirus: false,
      helicobacterPyloriAntigeno: false,
      azucaresReductores: false,
      agGiardiaLamblia: false,
      coprocultivo: false,
      calprotectina: false,

      muestraBacteriologia: false,
      tipoMuestraBacteriologia: "",
      gram: false,
      fresco: false,
      koh: false,
      ziehlNeelsen: false,
      diasZiehlNeelsen: "",
      hemocultivo: false,
      cultivoAntibiogramaBacteriologia: false,

      papTest: false,
      espermograma: false,
      eosinofilosMocoNasal: false,
      covidAntigeno: false,
      covidIgG: false,
      covidIgM: false,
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

            setFormData((prev: any) => ({
              ...prev,
              patientName: patientData.nombres + " " + patientData.apellidos,
              cedula: prev.cedula || (patientData.cedula ?? ""),
              age: calculateAge(patientData.fechaNacimiento ?? ""),
              direccion: prev.direccion || (patientData.direccion ?? ""),
              patientPhone: prev.telefono || (patientData.telefono ?? ""),
              date:
                prev.fechaAtencion || new Date().toISOString().split("T")[0],
              numero: prev.numero || "1",
            }));

            setResolviendoIds(false);
            return;
          } catch (error) {
            console.error("Error al parsear datos de sessionStorage:", error);
          }
        }

        // SOLO SI NO HAY DATOS EN SESSIONSTORAGE, LLAMAR A LA API
        let patientId: string | undefined;
        if (cedulaInit || (formData && formData.cedula)) {
          const paciente = await loadPatientByCedulaWithFormStats(
            cedulaInit || formData.cedula,
            "LAB-CLINICO",
            doctorId ?? "",
          );
          const doctor = await loadPatient(doctorId || "");
          patientId =
            paciente?.id ?? paciente?.data?.id ?? paciente?.patient?.id;

          if (paciente && !idForm) {
            setFormData((prev: any) => ({
              ...prev,
              patientName: paciente?.nombres + " " + paciente?.apellidos,
              cedula: prev.cedula || (paciente?.cedula ?? ""),
              age: calculateAge(paciente?.fechaNacimiento ?? ""),
              direccion: prev.direccion || (paciente?.direccion ?? ""),
              patientPhone: prev.telefono || (paciente?.telefono ?? ""),
              date:
                prev.fechaAtencion || new Date().toISOString().split("T")[0],
              numero:
                prev.numero ||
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

  async function exportToExcel() {
    try {
      const response = await fetch("/lab_clinico.xlsx");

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

      worksheet.getCell("A10").value = formData.biometriaHematica ? "X" : "";
      worksheet.getCell("A11").value = formData.eritrosedimentacion ? "X" : "";
      worksheet.getCell("A12").value = formData.hematocritoHemoglobina
        ? "X"
        : "";
      worksheet.getCell("A13").value = formData.plaquetasHematologia ? "X" : "";
      worksheet.getCell("A14").value = formData.reticulocitos ? "X" : "";
      worksheet.getCell("A15").value = formData.grupoSanguineoFactorRh
        ? "X"
        : "";
      worksheet.getCell("A16").value = formData.coombsDirecto ? "X" : "";
      worksheet.getCell("A17").value = formData.coombsIndirecto ? "X" : "";
      worksheet.getCell("A18").value = formData.celulasLE ? "X" : "";
      worksheet.getCell("A19").value = formData.hematozoario ? "X" : "";

      worksheet.getCell("A22").value = formData.tiempoCoagulacion ? "X" : "";
      worksheet.getCell("A23").value = formData.tiempoSangria ? "X" : "";
      worksheet.getCell("A24").value = formData.plaquetasCoagulacion ? "X" : "";
      worksheet.getCell("A25").value = formData.tp ? "X" : "";
      worksheet.getCell("A26").value = formData.ttp ? "X" : "";
      worksheet.getCell("A27").value = formData.inr ? "X" : "";
      worksheet.getCell("A28").value = formData.tiempoTrombina ? "X" : "";
      worksheet.getCell("A29").value = formData.fibrinogeno ? "X" : "";
      worksheet.getCell("A30").value = formData.dimeroD ? "X" : "";

      worksheet.getCell("A33").value = formData.glucosaAyunas ? "X" : "";
      worksheet.getCell("A34").value = formData.hemoglobinaGlicosilada
        ? "X"
        : "";
      worksheet.getCell("A35").value = formData.glucosaPP ? "X" : "";
      worksheet.getCell("A36").value = formData.curvaToleranciaGlucosa
        ? "X"
        : "";
      worksheet.getCell("A37").value = formData.horasCurvaToleranciaInput || "";
      worksheet.getCell("A38").value = formData.testSullivan ? "X" : "";
      worksheet.getCell("A39").value = formData.urea ? "X" : "";
      worksheet.getCell("A40").value = formData.bun ? "X" : "";
      worksheet.getCell("A41").value = formData.creatinina ? "X" : "";
      worksheet.getCell("A42").value = formData.acidoUrico ? "X" : "";
      worksheet.getCell("A43").value = formData.colesterol ? "X" : "";
      worksheet.getCell("A44").value = formData.hdlColesterol ? "X" : "";
      worksheet.getCell("A45").value = formData.ldlColesterol ? "X" : "";
      worksheet.getCell("A46").value = formData.trigliceridos ? "X" : "";
      worksheet.getCell("A47").value = formData.lipidosTotales ? "X" : "";
      worksheet.getCell("A48").value = formData.tgoAst ? "X" : "";
      worksheet.getCell("A49").value = formData.tgpAlt ? "X" : "";
      worksheet.getCell("A50").value = formData.gammaGT ? "X" : "";
      worksheet.getCell("A51").value = formData.bilirrubinasTotal ? "X" : "";
      worksheet.getCell("A52").value = formData.bilirrubinasDirecta ? "X" : "";
      worksheet.getCell("A53").value = formData.bilirrubinasIndirecta
        ? "X"
        : "";
      worksheet.getCell("A54").value = formData.proteinasTotales ? "X" : "";
      worksheet.getCell("A55").value = formData.albumina ? "X" : "";
      worksheet.getCell("A56").value = formData.globulina ? "X" : "";
      worksheet.getCell("A57").value = formData.amilasa ? "X" : "";
      worksheet.getCell("A58").value = formData.lipasa ? "X" : "";
      worksheet.getCell("A59").value = formData.fosfatasaAlcalina ? "X" : "";
      worksheet.getCell("A60").value = formData.fosfatasaAcida ? "X" : "";
      worksheet.getCell("A61").value = formData.fosfatasaAcidaProstatica
        ? "X"
        : "";
      worksheet.getCell("A62").value = formData.ldh ? "X" : "";
      worksheet.getCell("A63").value = formData.electrolitosNaKCl ? "X" : "";
      worksheet.getCell("G9").value = formData.electrolitosNaKClCa ? "X" : "";
      worksheet.getCell("G10").value = formData.calcioTotal ? "X" : "";
      worksheet.getCell("G11").value = formData.calcioIonico ? "X" : "";
      worksheet.getCell("G12").value = formData.fosforo ? "X" : "";
      worksheet.getCell("G13").value = formData.magnesio ? "X" : "";
      worksheet.getCell("G14").value = formData.cpk ? "X" : "";
      worksheet.getCell("G15").value = formData.ckMb ? "X" : "";
      worksheet.getCell("G16").value = formData.troponinaI ? "X" : "";
      worksheet.getCell("G17").value = formData.hierroSerico ? "X" : "";
      worksheet.getCell("G18").value = formData.ferritina ? "X" : "";
      worksheet.getCell("G19").value = formData.transferrina ? "X" : "";
      worksheet.getCell("G20").value = formData.fructosamina ? "X" : "";
      worksheet.getCell("G21").value = formData.peptidoC ? "X" : "";
      worksheet.getCell("G22").value = formData.vitaminaD ? "X" : "";

      worksheet.getCell("G26").value = formData.astoCuantitativo ? "X" : "";
      worksheet.getCell("G25").value = formData.aglutinacionesFebriles
        ? "X"
        : "";
      worksheet.getCell("G27").value = formData.frLatexCuantitativo ? "X" : "";
      worksheet.getCell("G28").value = formData.pcrCuantitativo ? "X" : "";
      worksheet.getCell("G29").value = formData.pcrUltrasensible ? "X" : "";
      worksheet.getCell("G30").value = formData.factorReumatoideoIgM ? "X" : "";
      worksheet.getCell("G31").value = formData.procalcitonina ? "X" : "";
      worksheet.getCell("G32").value = formData.vdrl ? "X" : "";
      worksheet.getCell("G33").value = formData.ftaAbs ? "X" : "";
      worksheet.getCell("G34").value = formData.hiv12 ? "X" : "";
      worksheet.getCell("G35").value = formData.hiv12P24Ag ? "X" : "";

      worksheet.getCell("G38").value = formData.t3 ? "X" : "";
      worksheet.getCell("G39").value = formData.t4 ? "X" : "";
      worksheet.getCell("G40").value = formData.tsh ? "X" : "";
      worksheet.getCell("G41").value = formData.t3Libre ? "X" : "";
      worksheet.getCell("G42").value = formData.t4Libre ? "X" : "";
      worksheet.getCell("G43").value = formData.lh ? "X" : "";
      worksheet.getCell("G44").value = formData.fsh ? "X" : "";
      worksheet.getCell("G45").value = formData.estradiol ? "X" : "";
      worksheet.getCell("G46").value = formData.prolactina ? "X" : "";
      worksheet.getCell("G47").value = formData.progesterona ? "X" : "";
      worksheet.getCell("G48").value = formData.testosteronaTotal ? "X" : "";
      worksheet.getCell("G49").value = formData.testosteronaLibre ? "X" : "";
      worksheet.getCell("G50").value = formData.dheas ? "X" : "";
      worksheet.getCell("G51").value = formData.bHcgCualitativa ? "X" : "";
      worksheet.getCell("G52").value = formData.bHcgCuantitativa ? "X" : "";
      worksheet.getCell("G53").value = formData.cortisolAM ? "X" : "";
      worksheet.getCell("G54").value = formData.cortisolPM ? "X" : "";
      worksheet.getCell("G55").value = formData.acth ? "X" : "";
      worksheet.getCell("G56").value = formData.igf1 ? "X" : "";
      worksheet.getCell("G57").value = formData.igfbp3 ? "X" : "";
      worksheet.getCell("G58").value = formData.insulina ? "X" : "";
      worksheet.getCell("G59").value = formData.insulinaPP ? "X" : "";
      worksheet.getCell("G60").value = formData.indiceHoma ? "X" : "";
      worksheet.getCell("G61").value = formData.parathormona ? "X" : "";
      worksheet.getCell("G62").value = formData.hgh ? "X" : "";

      worksheet.getCell("N10").value = formData.psaTotal ? "X" : "";
      worksheet.getCell("N11").value = formData.psaLibre ? "X" : "";
      worksheet.getCell("N12").value = formData.tiroglobulina ? "X" : "";
      worksheet.getCell("N13").value = formData.afp ? "X" : "";
      worksheet.getCell("N14").value = formData.cea ? "X" : "";
      worksheet.getCell("N15").value = formData.ca125 ? "X" : "";
      worksheet.getCell("N16").value = formData.ca153 ? "X" : "";
      worksheet.getCell("N17").value = formData.ca199 ? "X" : "";
      worksheet.getCell("N18").value = formData.ca724 ? "X" : "";
      worksheet.getCell("N19").value = formData.cyfra ? "X" : "";
      worksheet.getCell("N20").value = formData.he4 ? "X" : "";
      worksheet.getCell("N21").value = formData.b2Microglobulina ? "X" : "";

      worksheet.getCell("N24").value = formData.hPylori ? "X" : "";
      worksheet.getCell("N25").value = formData.hPyloriIgG ? "X" : "";
      worksheet.getCell("N26").value = formData.hPyloriIgM ? "X" : "";
      worksheet.getCell("N27").value = formData.acAntiAtg ? "X" : "";
      worksheet.getCell("N28").value = formData.acAntiTpo ? "X" : "";
      worksheet.getCell("N29").value = formData.acAntiReceptorTsh ? "X" : "";
      worksheet.getCell("N30").value = formData.igE ? "X" : "";
      worksheet.getCell("N31").value = formData.igG ? "X" : "";
      worksheet.getCell("N32").value = formData.igA ? "X" : "";
      worksheet.getCell("N33").value = formData.igM ? "X" : "";
      worksheet.getCell("N34").value = formData.anca ? "X" : "";
      worksheet.getCell("N35").value = formData.ana ? "X" : "";
      worksheet.getCell("N36").value = formData.acAntiDnads ? "X" : "";
      worksheet.getCell("N37").value = formData.acAntiCcp ? "X" : "";
      worksheet.getCell("N38").value = formData.c3 ? "X" : "";
      worksheet.getCell("N39").value = formData.c4 ? "X" : "";

      worksheet.getCell("N42").value = formData.torch ? "X" : "";
      worksheet.getCell("N43").value = formData.torchIgG ? "X" : "";
      worksheet.getCell("N44").value = formData.torchIgM ? "X" : "";
      worksheet.getCell("N45").value = formData.toxoplasma ? "X" : "";
      worksheet.getCell("N46").value = formData.toxoplasmaIgG ? "X" : "";
      worksheet.getCell("N47").value = formData.toxoplasmaIgM ? "X" : "";
      worksheet.getCell("N48").value = formData.rubeola ? "X" : "";
      worksheet.getCell("N49").value = formData.rubeolaIgG ? "X" : "";
      worksheet.getCell("N50").value = formData.rubeolaIgM ? "X" : "";
      worksheet.getCell("N51").value = formData.citomegalovirus ? "X" : "";
      worksheet.getCell("N52").value = formData.citomegalovirusIgG ? "X" : "";
      worksheet.getCell("N53").value = formData.citomegalovirusIgM ? "X" : "";
      worksheet.getCell("N54").value = formData.herpesI ? "X" : "";
      worksheet.getCell("N55").value = formData.herpesIIgG ? "X" : "";
      worksheet.getCell("N56").value = formData.herpesIIgM ? "X" : "";
      worksheet.getCell("N57").value = formData.herpesII ? "X" : "";
      worksheet.getCell("N58").value = formData.herpesIIIIgG ? "X" : "";
      worksheet.getCell("N59").value = formData.herpesIIIIgM ? "X" : "";
      worksheet.getCell("N60").value = formData.mononucleosis ? "X" : "";
      worksheet.getCell("N61").value = formData.epsteinBarr ? "X" : "";
      worksheet.getCell("N62").value = formData.epsteinBarrIgG ? "X" : "";
      worksheet.getCell("N63").value = formData.epsteinBarrIgM ? "X" : "";
      worksheet.getCell("V9").value = formData.acAntiMycobacterium ? "X" : "";
      worksheet.getCell("V10").value = formData.hepatitisA ? "X" : "";
      worksheet.getCell("V11").value = formData.hepatitisAIgG ? "X" : "";
      worksheet.getCell("V12").value = formData.hepatitisAIgM ? "X" : "";
      worksheet.getCell("V13").value = formData.hepatitisBHbsAg ? "X" : "";
      worksheet.getCell("V14").value = formData.hepatitisC ? "X" : "";

      worksheet.getCell("V17").value = formData.elementalMicroscopico
        ? "X"
        : "";
      worksheet.getCell("V18").value = formData.gramGotaFresca ? "X" : "";
      worksheet.getCell("V19").value = formData.cultivoAntibiograma ? "X" : "";

      worksheet.getCell("V20").value = formData.microalbuminuria ? "X" : "";
      worksheet.getCell("V21").value = formData.proteinogramaCreatinina
        ? "X"
        : "";
      worksheet.getCell("V22").value = formData.baar ? "X" : "";
      worksheet.getCell("V23").value = formData.diasBaarInput || "";
      worksheet.getCell("V24").value = formData.panelDrogas ? "X" : "";

      worksheet.getCell("V28").value = formData.coproparasitario ? "X" : "";
      worksheet.getCell("V29").value = formData.coproparasitarioSeriado
        ? "X"
        : "";
      worksheet.getCell("V30").value = formData.diasCoproparasitarioInput || "";
      worksheet.getCell("V31").value = formData.sangreOculta ? "X" : "";
      worksheet.getCell("V32").value = formData.pmn ? "X" : "";
      worksheet.getCell("V33").value = formData.rotavirus ? "X" : "";
      worksheet.getCell("V34").value = formData.adenovirus ? "X" : "";
      worksheet.getCell("V35").value = formData.helicobacterPyloriAntigeno
        ? "X"
        : "";
      worksheet.getCell("V36").value = formData.azucaresReductores ? "X" : "";
      worksheet.getCell("V37").value = formData.agGiardiaLamblia ? "X" : "";
      worksheet.getCell("V38").value = formData.coprocultivo ? "X" : "";
      worksheet.getCell("V39").value = formData.calprotectina ? "X" : "";

      worksheet.getCell("V42").value = formData.muestraBacteriologia ? "X" : "";
      worksheet.getCell("V43").value =
        formData.tipoMuestraBacteriologiaInput || "";
      worksheet.getCell("V44").value = formData.gram ? "X" : "";
      worksheet.getCell("V45").value = formData.fresco ? "X" : "";
      worksheet.getCell("V46").value = formData.koh ? "X" : "";
      worksheet.getCell("V47").value = formData.ziehlNeelsen ? "X" : "";
      worksheet.getCell("V48").value = formData.diasZiehlNeelsenInput || "";
      worksheet.getCell("V49").value = formData.hemocultivo ? "X" : "";
      worksheet.getCell("V50").value = formData.cultivoAntibiogramaBacteriologia
        ? "X"
        : "";

      worksheet.getCell("V53").value = formData.papTest ? "X" : "";
      worksheet.getCell("V54").value = formData.espermograma ? "X" : "";
      worksheet.getCell("V55").value = formData.eosinofilosMocoNasal ? "X" : "";
      worksheet.getCell("V56").value = formData.covidAntigeno ? "X" : "";
      worksheet.getCell("V57").value = formData.covidIgG ? "X" : "";
      worksheet.getCell("V58").value = formData.covidIgM ? "X" : "";

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Laboratorio_${formData.patientName || "paciente"}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error al exportar a Excel:", error);
      alert("Error al exportar a Excel");
    }
  }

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
      msp_form_id: "a00db45e-b356-1b43-b0bd-bb774404e994",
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
      toast.success("Formulario de laboratorio clínico guardado");
      clearFormSessionStorage();
      handleCancel();
    } else
      toast.error(
        errorRegisterCompleteForm ||
          "Error al registrar el formulario de laboratorio clínico",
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
        msp_form_id: "a00db45e-b356-1b43-b0bd-bb774404e994",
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

  const renderSection = (
    title: string,
    fields: {
      label: string;
      name: string;
      hasInput?: boolean;
      inputType?: string;
      inputName?: string;
    }[],
  ) => (
    <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
      <CardHeader className="bg-gradient-to-r from-blue-100 to-cyan-100 border-b border-gray-200">
        <CardTitle className="text-blue-800 uppercase">{title}</CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {fields.map((field) => (
            <div
              key={field.name}
              className="flex flex-col space-y-2 justify-center my-1"
            >
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id={field.name}
                  name={field.name}
                  checked={
                    formData[field.name as keyof LaboratoryFormData] as boolean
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
                {field.hasInput && (
                  <div className="flex items-center w-[35%]">
                    <Input
                      type={field.inputType || "text"}
                      id={`${field.name}-input`}
                      name={field.inputName || `${field.name}Input`}
                      value={
                        formData[
                          (field.inputName ||
                            `${field.name}Input`) as keyof LaboratoryFormData
                        ] as string
                      }
                      onChange={handleChange}
                      className="flex-1 border-gray-300 focus:border-blue-500"
                      placeholder={`ingrese valor`}
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );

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
                  Formulario de Laboratorio y Estudios Especiales
                </h1>
                <p className="text-sm text-gray-600 font-medium">
                  Complete todos los estudios de laboratorio y diagnósticos
                  requeridos
                </p>
              </div>
              0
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

          {renderSection("HEMATOLOGÍA", [
            { label: "Biometría hemática", name: "biometriaHematica" },
            { label: "Eritrosedimentación", name: "eritrosedimentacion" },
            {
              label: "Hematocrito-hemoglobina",
              name: "hematocritoHemoglobina",
            },
            { label: "Plaquetas", name: "plaquetasHematologia" },
            { label: "Reticulocitos", name: "reticulocitos" },
            {
              label: "Grupo Sanguíneo y factor Rh",
              name: "grupoSanguineoFactorRh",
            },
            { label: "Coombs Directo", name: "coombsDirecto" },
            { label: "Coombs Indirecto", name: "coombsIndirecto" },
            { label: "Células L.E.", name: "celulasLE" },
            { label: "Hematozoario", name: "hematozoario" },
          ])}

          {renderSection("COAGULACIÓN", [
            { label: "Tiempo de coagulación", name: "tiempoCoagulacion" },
            { label: "Tiempo de sangría", name: "tiempoSangria" },
            { label: "Plaquetas", name: "plaquetasCoagulacion" },
            { label: "TP", name: "tp" },
            { label: "TTP", name: "ttp" },
            { label: "INR", name: "inr" },
            { label: "TT (Tiempo de trombina)", name: "tiempoTrombina" },
            { label: "Fibrinógeno", name: "fibrinogeno" },
            { label: "Dímero D", name: "dimeroD" },
          ])}

          {renderSection("QUÍMICA SANGUÍNEA", [
            { label: "Glucosa ayunas", name: "glucosaAyunas" },
            {
              label: "Hemoglobina glicosilada A1c",
              name: "hemoglobinaGlicosilada",
            },
            { label: "Glucosa PP", name: "glucosaPP" },
            {
              label: "Curva de tolerancia glucosa (horas)",
              name: "curvaToleranciaGlucosa",
              hasInput: true,
              inputType: "text",
              inputName: "horasCurvaToleranciaInput",
            },
            { label: "Test de sullivan (50g / 1 hora)", name: "testSullivan" },
            { label: "Urea", name: "urea" },
            { label: "BUN", name: "bun" },
            { label: "Creatinina", name: "creatinina" },
            { label: "Ácido úrico", name: "acidoUrico" },
            { label: "Colesterol", name: "colesterol" },
            { label: "HDL colesterol", name: "hdlColesterol" },
            { label: "LDL colesterol", name: "ldlColesterol" },
            { label: "Triglicéridos", name: "trigliceridos" },
            { label: "Lípidos totales", name: "lipidosTotales" },
            { label: "TGO/AST", name: "tgoAst" },
            { label: "TGP/ALT", name: "tgpAlt" },
            { label: "Gamma GT", name: "gammaGT" },
            { label: "Bilirrubinas total", name: "bilirrubinasTotal" },
            { label: "Bilirrubinas directa", name: "bilirrubinasDirecta" },
            { label: "Bilirrubinas indirecta", name: "bilirrubinasIndirecta" },
            { label: "Proteínas totales", name: "proteinasTotales" },
            { label: "Albúmina", name: "albumina" },
            { label: "Globulina", name: "globulina" },
            { label: "Amilasa", name: "amilasa" },
            { label: "Lipasa", name: "lipasa" },
            { label: "Fosfatasa alcalina (ALP)", name: "fosfatasaAlcalina" },
            { label: "Fosfatasa ácida (ACP)", name: "fosfatasaAcida" },
            {
              label: "Fosfatasa ácida prostática",
              name: "fosfatasaAcidaProstatica",
            },
            { label: "LDH (deshidrogenasa láctica)", name: "ldh" },
            { label: "Electrolitos (Na-K-Cl)", name: "electrolitosNaKCl" },
            {
              label: "Electrolitos (Na-K-Ca iónico)",
              name: "electrolitosNaKClCa",
            },
            { label: "Calcio total", name: "calcioTotal" },
            { label: "Calcio iónico", name: "calcioIonico" },
            { label: "Fósforo", name: "fosforo" },
            { label: "Magnesio", name: "magnesio" },
            { label: "CPK", name: "cpk" },
            { label: "CK-MB", name: "ckMb" },
            { label: "Troponina I", name: "troponinaI" },
            { label: "Hierro sérico", name: "hierroSerico" },
            { label: "Ferritina", name: "ferritina" },
            { label: "Transferrina", name: "transferrina" },
            { label: "Fructosamina", name: "fructosamina" },
            { label: "Péptido C", name: "peptidoC" },
            { label: "Vitamina D", name: "vitaminaD" },
          ])}
          {renderSection("SEROLOGÍA", [
            {
              label: "Aglutinaciones febriles",
              name: "aglutinacionesFebriles",
            },
            { label: "Asto cuantitativo", name: "astoCuantitativo" },
            { label: "FR (látex) cuantitativo", name: "frLatexCuantitativo" },
            { label: "PCR cuantitativo", name: "pcrCuantitativo" },
            { label: "PCR ultrasensible", name: "pcrUltrasensible" },
            { label: "Factor reumatoideo Ig M", name: "factorReumatoideoIgM" },
            { label: "Procalcitonina (PCT)", name: "procalcitonina" },
            { label: "VDRL", name: "vdrl" },
            { label: "FTA-ABS", name: "ftaAbs" },
            { label: "HIV 1-2", name: "hiv12" },
            { label: "HIV 1-2 p24 Ag", name: "hiv12P24Ag" },
          ])}

          {renderSection("ENDOCRINOLOGÍA", [
            { label: "T3", name: "t3" },
            { label: "T4", name: "t4" },
            { label: "TSH", name: "tsh" },
            { label: "T3 libre", name: "t3Libre" },
            { label: "T4 libre", name: "t4Libre" },
            { label: "LH", name: "lh" },
            { label: "FSH", name: "fsh" },
            { label: "Estradiol (E2)", name: "estradiol" },
            { label: "Prolactina", name: "prolactina" },
            { label: "Progesterona", name: "progesterona" },
            { label: "Testosterona Total", name: "testosteronaTotal" },
            { label: "Testosterona Libre", name: "testosteronaLibre" },
            { label: "DHEAS", name: "dheas" },
            { label: "B-HCG Cualitativa", name: "bHcgCualitativa" },
            { label: "B-HCG Cuantitativa", name: "bHcgCuantitativa" },
            { label: "Cortisol AM", name: "cortisolAM" },
            { label: "Cortisol PM", name: "cortisolPM" },
            { label: "ACTH", name: "acth" },
            { label: "HGH (hormona de crecimiento)", name: "hgh" },
            { label: "IGF1", name: "igf1" },
            { label: "IGFBP3", name: "igfbp3" },
            { label: "Insulina", name: "insulina" },
            { label: "Insulina PP", name: "insulinaPP" },
            { label: "Índice HOMA", name: "indiceHoma" },
            { label: "Parathormona (PTH)", name: "parathormona" },
          ])}

          {renderSection("MARCADORES ONCOLÓGICOS", [
            { label: "PSA total", name: "psaTotal" },
            { label: "PSA libre", name: "psaLibre" },
            { label: "Tiroglobulina", name: "tiroglobulina" },
            { label: "AFP (Alfafetoproteína)", name: "afp" },
            { label: "CEA (Ag. Carcinoembrionario)", name: "cea" },
            { label: "CA 125 (Ovario)", name: "ca125" },
            { label: "CA 15-3 (Mama)", name: "ca153" },
            {
              label: "CA 19-9 (Páncreas/gástrico e intestinal)",
              name: "ca199",
            },
            { label: "CA 72-4 (Estómago)", name: "ca724" },
            { label: "CYFRA (Pulmón)", name: "cyfra" },
            { label: "HE4", name: "he4" },
            { label: "B2Microglobulina (B2M)", name: "b2Microglobulina" },
          ])}

          {renderSection("AUTOINMUNIDAD", [
            { label: "H. pylori", name: "hPylori" },
            { label: "H. pylori Ig G", name: "hPyloriIgG" },
            { label: "H. pylori Ig M", name: "hPyloriIgM" },
            {
              label: "Ac. Anti ATG (Ac. antitiroglobulina)",
              name: "acAntiAtg",
            },
            { label: "Ac. Anti TPO (Ac. antiperoxidasa)", name: "acAntiTpo" },
            {
              label: "Ac. Anti receptor TSH (TRAb)",
              name: "acAntiReceptorTsh",
            },
            { label: "Ig E", name: "igE" },
            { label: "Ig G", name: "igG" },
            { label: "Ig A", name: "igA" },
            { label: "Ig M", name: "igM" },
            { label: "ANCA", name: "anca" },
            { label: "ANA (Ac. antinucleares)", name: "ana" },
            { label: "Ac. Anti DNAds", name: "acAntiDnads" },
            { label: "Anti CCP (Ac. anticitrulina)", name: "acAntiCcp" },
            { label: "C3", name: "c3" },
            { label: "C4", name: "c4" },
          ])}

          {renderSection("INFECCIOSAS", [
            { label: "TORCH", name: "torch" },
            { label: "TORCH Ig G", name: "torchIgG" },
            { label: "TORCH Ig M", name: "torchIgM" },
            { label: "Toxoplasma", name: "toxoplasma" },
            { label: "Toxoplasma Ig G", name: "toxoplasmaIgG" },
            { label: "Toxoplasma Ig M", name: "toxoplasmaIgM" },
            { label: "Rubéola", name: "rubeola" },
            { label: "Rubéola Ig G", name: "rubeolaIgG" },
            { label: "Rubéola Ig M", name: "rubeolaIgM" },
            { label: "Citomegalovirus", name: "citomegalovirus" },
            { label: "Citomegalovirus Ig G", name: "citomegalovirusIgG" },
            { label: "Citomegalovirus Ig M", name: "citomegalovirusIgM" },
            { label: "Herpes I", name: "herpesI" },
            { label: "Herpes I Ig G", name: "herpesIIgG" },
            { label: "Herpes I Ig M", name: "herpesIIgM" },
            { label: "Herpes II", name: "herpesII" },
            { label: "Herpes II Ig G", name: "herpesIIIIgG" },
            { label: "Herpes II Ig M", name: "herpesIIIIgM" },
            { label: "Mononucleosis (Monotest)", name: "mononucleosis" },
            { label: "Epstein Barr", name: "epsteinBarr" },
            { label: "Epstein Barr Ig G", name: "epsteinBarrIgG" },
            { label: "Epstein Barr Ig M", name: "epsteinBarrIgM" },
            {
              label: "Ac. anti Mycobacterium tuberculosis",
              name: "acAntiMycobacterium",
            },
            { label: "Hepatitis A (HAV)", name: "hepatitisA" },
            { label: "Hepatitis A (HAV) Ig G", name: "hepatitisAIgG" },
            { label: "Hepatitis A (HAV) Ig M", name: "hepatitisAIgM" },
            {
              label: "Hepatitis B: HBsAg (Antígeno australiano)",
              name: "hepatitisBHbsAg",
            },
            { label: "Hepatitis C (HVC)", name: "hepatitisC" },
          ])}

          {renderSection("UROANÁLISIS", [
            {
              label: "Elemental y microscópico (EMO)",
              name: "elementalMicroscopico",
            },
            { label: "Gram de gota fresca", name: "gramGotaFresca" },
            { label: "Cultivo y antibiograma", name: "cultivoAntibiograma" },
            { label: "Microalbuminuria", name: "microalbuminuria" },
            {
              label: "Depuración de creatinina",
              name: "proteinogramaCreatinina",
            },
            {
              label: "BAAR (días)",
              name: "baar",
              hasInput: true,
              inputType: "text",
              inputName: "diasBaarInput",
            },
            { label: "Panel de drogas", name: "panelDrogas" },
          ])}

          {renderSection("COPROANÁLISIS", [
            { label: "Coproparasitario", name: "coproparasitario" },
            {
              label: "Coproparasitario seriado (días)",
              name: "coproparasitarioSeriado",
              hasInput: true,
              inputType: "text",
              inputName: "diasCoproparasitarioInput",
            },
            { label: "Sangre oculta", name: "sangreOculta" },
            { label: "PMN (polimorfonucleares)", name: "pmn" },
            { label: "Rotavirus", name: "rotavirus" },
            { label: "Adenovirus", name: "adenovirus" },
            {
              label: "Helicobacter pylori antígeno",
              name: "helicobacterPyloriAntigeno",
            },
            { label: "Azúcares reductores", name: "azucaresReductores" },
            { label: "Ag. Giardia lamblia", name: "agGiardiaLamblia" },
            { label: "Coprocultivo", name: "coprocultivo" },
            { label: "Calprotectina", name: "calprotectina" },
          ])}

          {renderSection("BACTERIOLOGÍA", [
            {
              label: "Muestra",
              name: "muestraBacteriologia",
              hasInput: true,
              inputType: "text",
              inputName: "tipoMuestraBacteriologiaInput",
            },
            { label: "Gram", name: "gram" },
            { label: "Fresco", name: "fresco" },
            { label: "KOH", name: "koh" },
            {
              label: "Ziehl neelsen (BAAR) (días)",
              name: "ziehlNeelsen",
              hasInput: true,
              inputType: "text",
              inputName: "diasZiehlNeelsenInput",
            },
            { label: "Hemocultivo", name: "hemocultivo" },
            {
              label: "Cultivo y antibiograma",
              name: "cultivoAntibiogramaBacteriologia",
            },
          ])}

          {renderSection("OTROS", [
            { label: "PAP TEST", name: "papTest" },
            { label: "Espermograma", name: "espermograma" },
            {
              label: "Eosinófilos en moco nasal",
              name: "eosinofilosMocoNasal",
            },
            { label: "COVID antígeno", name: "covidAntigeno" },
            { label: "COVID Ig G", name: "covidIgG" },
            { label: "COVID Ig M", name: "covidIgM" },
          ])}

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
