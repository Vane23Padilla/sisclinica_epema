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
import {
  FileText,
  Save,
  Shield,
  Trash2,
  Download,
  Ban,
  Loader2,
} from "lucide-react";
import ExcelJS from "exceljs";
import { toast } from "sonner";
import { useSearchParams, useParams } from "next/navigation";
import { useCompleteForms } from "@/src/presentation/hooks/useCompleteForms";
import { usePatients } from "@/src/presentation/hooks/usePatients";
import { useAuth } from "@/src/presentation/hooks/useAuth";
import { Toaster } from "@/components/ui/sonner";
import { useRouter as Rout } from "next/navigation";
import { MSP004DiagnosisRow } from "@/components/MSP077DiagnosisRow";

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
  const tallaM = tallaNum;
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
  const limite = sexo === "M" ? 94 : sexo === "F" ? 80 : 94;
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

export default function MedicalHistoryForm() {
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
  const { loadPatientByCedulaWithFormStats } = usePatients();
  const { user } = useAuth?.() ?? { user: null };
  const [isSavingData, setIsSavingData] = useState(false);

  const [formData, setFormData] = useState<any>(() => {
    const defaultData = {
      systemInstitution: "EP - EMA",
      healthEstablishment: "EP - EMA",
      unicodigo: "34018",
      surnames: "",
      names: "",
      gender: "",
      idNumber: "",
      examDate: "",
      numero: "",
      age: "",
      religion: "",
      bloodType: "",
      laterality: "",
      sexualOrientation: "",
      maritalStatus: "",
      educationLevel: "",
      disabilityType: "",
      occupation: "",
      workArea: "",
      relevantActivities: "",

      personalHistory: "",
      familyHistory: "",
      workAccidentDescription: "",
      workAccidentReported: "",
      workAccidentSpecification: "",
      workAccidentDate: "",
      occupationalDiseaseDescription: "",
      occupationalDiseaseReported: "",
      occupationalDiseaseSpecification: "",
      occupationalDiseaseDate: "",
      commonDiseases: "",

      extracurricularActivities: "",

      smoking: "",
      smokingTime: "",
      smokingAmount: "",
      smokingEx: "",
      smokingAbstinence: "",
      alcohol: "",
      alcoholTime: "",
      alcoholAmount: "",
      alcoholEx: "",
      alcoholAbstinence: "",
      otherDrugs: "",
      otherDrugsTime: "",
      otherDrugsAmount: "",
      otherDrugsEx: "",
      otherDrugsAbstinence: "",
      physicalActivity: "",
      physicalActivityTime: "",
      medication: "",
      medicationAmount: "",

      previousJobs: [
        {
          company: "",
          workTime: "",
          activities: "",
          physicalRisk: false,
          mechanicalRisk: false,
          chemicalRisk: false,
          biologicalRisk: false,
          ergonomicRisk: false,
          psychosocialRisk: false,
          preventiveMeasures: "",
        },
      ],

      currentRisks: [
        {
          position: "",
          risks: "",
          preventiveMeasures: "",
        },
      ],

      menarche: "",
      cycles: "",
      lastMenstruation: "",
      pregnancies: "",
      births: "",
      cesareans: "",
      abortions: "",
      childrenAlive: "",
      childrenDeceased: "",
      activeSexLife: "",
      contraceptionMethod: "",
      papTest: "",
      papTestDate: "",
      colposcopy: "",
      colposcopyDate: "",
      breastUltrasound: "",
      breastUltrasoundDate: "",
      mammography: "",
      mammographyDate: "",

      maleContraception: "",
      maleChildrenAlive: "",
      maleChildrenDeceased: "",
      prostateCheck: "",
      prostateCheckDate: "",
      prostateCheckResult: "",

      bloodPressure: "",
      temperature: "",
      heartRate: "",
      oxygenSaturation: "",
      respiratoryRate: "",
      weight: "",
      height: "",
      bmi: "",
      abdominalCircumference: "",

      sensoryOrgans: "",
      respiratorySystem: "",
      cardiovascularSystem: "",
      genitourinarySystem: "",
      musculoskeletalSystem: "",
      endocrineSystem: "",
      hemolymphaticSystem: "",
      nervousSystem: "",

      scars: "",
      tattoos: "",
      skinAppendages: "",

      externalAuditoryCanal: "",
      auricle: "",
      tympanum: "",

      septum: "",
      turbinates: "",
      mucousMembranes: "",
      paranasalSinuses: "",

      eyelids: "",
      conjunctiva: "",
      pupils: "",
      cornea: "",
      mobility: "",

      scars: "",
      tattoos: "",
      skinAppendages: "",

      externalAuditoryCanal: "",
      auricle: "",
      tympanum: "",

      septum: "",
      turbinates: "",
      mucousMembranes: "",
      paranasalSinuses: "",

      eyelids: "",
      conjunctiva: "",
      pupils: "",
      cornea: "",
      mobility: "",

      lips: "",
      tongue: "",
      pharynx: "",
      tonsils: "",
      dentition: "",

      thyroid: "",
      neckMobility: "",
      breasts: "",
      heart: "",

      lungs: "",
      ribCage: "",

      abdominalRibCage: "",
      viscera: "",
      abdominalWall: "",
      flexibility: "",

      pelvis: "",
      genitals: "",

      vascular: "",
      upperLimbs: "",
      lowerLimbs: "",

      deviation: "",
      pain: "",

      strength: "",
      sensitivity: "",
      gait: "",
      reflexes: "",

      pathologicalFindings: "",

      examType: "",
      examDate2: "",
      examResult: "",
      examObservations: "",

      diagnosis1: "",
      diagnosis1Type: "",
      diagnosis1Code: "",
      diagnosis1Condition: "",

      diagnosis2: "",
      diagnosis2Type: "",
      diagnosis2Code: "",
      diagnosis2Condition: "",

      diagnosis3: "",
      diagnosis3Type: "",
      diagnosis3Code: "",
      diagnosis3Condition: "",

      diagnosis4: "",
      diagnosis4Type: "",
      diagnosis4Code: "",
      diagnosis4Condition: "",

      diagnosis5: "",
      diagnosis5Type: "",
      diagnosis5Code: "",
      diagnosis5Condition: "",

      aptitude: "",
      observationType: "",
      limitationType: "",

      recommendations: "",

      attentionDate: "",
      attentionTime: "",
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

  const [exams, setExams] = useState([
    { id: 1, type: "", date: "", result: "" },
  ]);

  const addExam = () => {
    setExams([...exams, { id: Date.now(), type: "", date: "", result: "" }]);
  };

  const removeExam = (id) => {
    if (exams.length > 1) {
      setExams(exams.filter((exam) => exam.id !== id));
    }
  };

  const updateExam = (id, field, value) => {
    setExams(
      exams.map((exam) =>
        exam.id === id ? { ...exam, [field]: value } : exam,
      ),
    );
  };

  const addPreviousJob = () => {
    if (formData.previousJobs.length < 5) {
      setFormData((prev) => ({
        ...prev,
        previousJobs: [
          ...prev.previousJobs,
          {
            company: "",
            workTime: "",
            activities: "",
            physicalRisk: false,
            mechanicalRisk: false,
            chemicalRisk: false,
            biologicalRisk: false,
            ergonomicRisk: false,
            psychosocialRisk: false,
            preventiveMeasures: "",
          },
        ],
      }));
    }
  };

  const removePreviousJob = (index: number) => {
    if (formData.previousJobs.length > 1) {
      setFormData((prev) => ({
        ...prev,
        previousJobs: prev.previousJobs.filter((_, i) => i !== index),
      }));
    }
  };

  const updatePreviousJob = (index: number, field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      previousJobs: prev.previousJobs.map((job, i) =>
        i === index ? { ...job, [field]: value } : job,
      ),
    }));
  };

  const addCurrentRisk = () => {
    if (formData.currentRisks.length < 7) {
      setFormData((prev) => ({
        ...prev,
        currentRisks: [
          ...prev.currentRisks,
          {
            position: "",
            risks: "",
            preventiveMeasures: "",
          },
        ],
      }));
    }
  };

  const removeCurrentRisk = (index: number) => {
    if (formData.currentRisks.length > 1) {
      setFormData((prev) => ({
        ...prev,
        currentRisks: prev.currentRisks.filter((_, i) => i !== index),
      }));
    }
  };

  const updateCurrentRisk = (index: number, field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      currentRisks: prev.currentRisks.map((risk, i) =>
        i === index ? { ...risk, [field]: value } : risk,
      ),
    }));
  };

  const examTypes = [
    "PAPANICOLAOU",
    "COLPOSCOPIA",
    "ECO MAMARIO",
    "MAMOGRAFÍA",
  ];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    setIsSavingData(true);
    e.preventDefault();
    if (!ids.patientId || !ids.doctorId) {
      toast.error("No se pudo resolver el paciente o el médico.");
      setIsSavingData(false);
      return;
    }
    if (resolviendoIds) {
      toast.error("No se pudo resolver el paciente o el médico.");
      return;
    }

    const payloadData = {
      ...formData,
      exams: exams,
    };

    const payload = {
      medical_record_id: "1",
      msp_form_id: "14a6ddc6-6630-44df-b350-791faa681cdc",
      patient_id: ids.patientId,
      doctor_id: ids.doctorId,
      data: JSON.stringify(payloadData),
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
      toast.success("Formulario de radiografia dental");
      clearFormSessionStorage();
      handleCancel();
    } else
      toast.error(
        errorRegisterCompleteForm ||
          "Error al registrar el formulario de radiografia dental",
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

      const payloadData = {
        ...formData,
        exams: exams,
      };

      const payload = {
        medical_record_id: "1",
        msp_form_id: "14a6ddc6-6630-44df-b350-791faa681cdc",
        patient_id: ids.patientId,
        doctor_id: ids.doctorId,
        data: JSON.stringify(payloadData),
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
  const [idForm, setIdFrom] = useState<string>(() => {
    const action = sessionStorage.getItem("action");
    if (typeof window !== "undefined" && action === "edit") {
      return sessionStorage.getItem("idForm") || "";
    }
    return "";
  });

  const [cedulaInit] = useState<string>(
    () => searchParams?.get("cedula") || (params as any)?.cedula || "",
  );
  const resolvedOnceRef = useRef(false);

  const clearFormSessionStorage = () => {
    sessionStorage.removeItem("formData");
    sessionStorage.removeItem("idForm");
    sessionStorage.removeItem("cedula");
  };
  const toISODate = (val?: string) => {
    if (!val) return "";
    // Si ya está en ISO (aaaa-mm-dd), respétalo
    if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
    // Convierte dd/mm/aaaa -> aaaa-mm-dd
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(val);
    if (!m) return "";
    const [, dd, mm, yyyy] = m;
    return `${yyyy}-${mm}-${dd}`;
  };

  useEffect(() => {
    if (resolvedOnceRef.current) return;
    resolvedOnceRef.current = true;

    const loadFormData = async () => {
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
              ...(formData || {}),
              names: prev.names || patientData.nombres || "",
              surnames: prev.surnames || patientData.apellidos || "",
              idNumber: prev.idNumber || patientData.cedula || "",
              examDate: prev.examDate || new Date().toISOString().split("T")[0],
              workAccidentDate:
                prev.examDate || new Date().toISOString().split("T")[0],
              gender:
                prev.gender ||
                (patientData.genero === "Masculino"
                  ? "M"
                  : patientData.genero === "Femenino"
                    ? "F"
                    : ""),
              age: prev.age || calculateAge(patientData.fechaNacimiento || ""),
              numero: prev.numero || "1",
              previousJobs: formData?.previousJobs || [
                {
                  company: formData?.previousCompany || "",
                  workTime: formData?.previousWorkTime || "",
                  activities: formData?.previousActivities || "",
                  physicalRisk: formData?.previousPhysicalRisk || false,
                  mechanicalRisk: formData?.previousMechanicalRisk || false,
                  chemicalRisk: formData?.previousChemicalRisk || false,
                  biologicalRisk: formData?.previousBiologicalRisk || false,
                  ergonomicRisk: formData?.previousErgonomicRisk || false,
                  psychosocialRisk: formData?.previousPsychosocialRisk || false,
                  preventiveMeasures:
                    formData?.previousPreventiveMeasures || "",
                },
              ],
              currentRisks: formData?.currentRisks || [
                {
                  position: formData?.currentPosition || "",
                  risks: formData?.currentRisks || "",
                  preventiveMeasures: formData?.currentPreventiveMeasures || "",
                },
              ],
            }));

            setResolviendoIds(false);
            return;
          } catch (error) {
            console.error("Error al parsear datos de sessionStorage:", error);
          }
        }

        // SOLO SI NO HAY DATOS EN SESSIONSTORAGE, LLAMAR A LA API
        let patientId: string | undefined;
        const cedulaToUse = formData.cedula || cedulaInit || formData.idNumber;

        if (cedulaToUse) {
          const paciente = await loadPatientByCedulaWithFormStats(
            cedulaToUse,
            "MSP-077",
            doctorId ?? "",
          );

          patientId =
            paciente?.id ?? paciente?.data?.id ?? paciente?.patient?.id;

          if (paciente) {
            setFormData((prev: any) => ({
              ...prev,
              ...(formData || {}),
              names: prev.names || paciente?.nombres || "",
              surnames: prev.surnames || paciente?.apellidos || "",
              idNumber: prev.idNumber || paciente?.cedula || "",
              examDate: prev.examDate || new Date().toISOString().split("T")[0],
              workAccidentDate:
                prev.examDate || new Date().toISOString().split("T")[0],
              gender:
                prev.gender ||
                ((paciente?.genero ?? "").toLowerCase().startsWith("m")
                  ? "M"
                  : (paciente?.genero ?? "").toLowerCase().startsWith("f")
                    ? "F"
                    : ""),
              age: prev.age || calculateAge(paciente?.fechaNacimiento || ""),
              numero:
                prev.numero ||
                (paciente.siguienteNumeroFormulario?.toString() ?? ""),
              previousJobs: formData?.previousJobs || [
                {
                  company: formData?.previousCompany || "",
                  workTime: formData?.previousWorkTime || "",
                  activities: formData?.previousActivities || "",
                  physicalRisk: formData?.previousPhysicalRisk || false,
                  mechanicalRisk: formData?.previousMechanicalRisk || false,
                  chemicalRisk: formData?.previousChemicalRisk || false,
                  biologicalRisk: formData?.previousBiologicalRisk || false,
                  ergonomicRisk: formData?.previousErgonomicRisk || false,
                  psychosocialRisk: formData?.previousPsychosocialRisk || false,
                  preventiveMeasures:
                    formData?.previousPreventiveMeasures || "",
                },
              ],
              currentRisks: formData?.currentRisks || [
                {
                  position: formData?.currentPosition || "",
                  risks: formData?.currentRisks || "",
                  preventiveMeasures: formData?.currentPreventiveMeasures || "",
                },
              ],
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
    };

    loadFormData();
  }, []);

  const exportToExcel = async () => {
    try {
      const response = await fetch("/4.xlsx");
      const arrayBuffer = await response.arrayBuffer();

      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(arrayBuffer);
      const worksheet = workbook.getWorksheet(1);

      worksheet.getCell("A4").value = formData.systemInstitution;
      worksheet.getCell("D4").value = formData.healthEstablishment;
      worksheet.getCell("G4").value = formData.unicodigo;
      worksheet.getCell("I4").value = formData.surnames;
      worksheet.getCell("L4").value = formData.names;
      worksheet.getCell("R4").value = formData.gender;
      worksheet.getCell("S4").value = formData.idNumber;
      worksheet.getCell("W4").value = formData.examDate;
      worksheet.getCell("C1").value = formData.numero;

      worksheet.getCell("A9").value = formData.age;
      worksheet.getCell("B9").value = formData.religion;
      worksheet.getCell("D9").value = formData.bloodType;
      worksheet.getCell("F9").value = formData.laterality;
      worksheet.getCell("G9").value = formData.sexualOrientation;
      worksheet.getCell("L9").value = formData.maritalStatus;
      worksheet.getCell("P9").value = formData.educationLevel;
      worksheet.getCell("R9").value = formData.disabilityType;
      worksheet.getCell("V9").value = formData.occupation;
      worksheet.getCell("A11").value = formData.workArea;
      worksheet.getCell("D11").value = formData.relevantActivities;

      worksheet.getCell("A15").value = formData.personalHistory;
      worksheet.getCell("A18").value = formData.familyHistory;
      worksheet.getCell("A23").value = formData.workAccidentDescription;

      if (formData.workAccidentReported === "SI") {
        worksheet.getCell("P21").value = "X";
        worksheet.getCell("U21").value = "";
      } else if (formData.workAccidentReported === "NO") {
        worksheet.getCell("P21").value = "";
        worksheet.getCell("U21").value = "X";
      }

      worksheet.getCell("S21").value = formData.workAccidentSpecification;
      worksheet.getCell("X21").value = formData.workAccidentDate;
      worksheet.getCell("A29").value = formData.occupationalDiseaseDescription;
      if (formData.occupationalDiseaseReported === "SI") {
        worksheet.getCell("P27").value = "X";
        worksheet.getCell("U27").value = "";
      } else if (formData.occupationalDiseaseReported === "NO") {
        worksheet.getCell("P27").value = "";
        worksheet.getCell("U27").value = "X";
      }
      worksheet.getCell("S27").value =
        formData.occupationalDiseaseSpecification;
      worksheet.getCell("X27").value = formData.occupationalDiseaseDate;
      worksheet.getCell("A34").value = formData.commonDiseases;

      worksheet.getCell("A38").value = formData.extracurricularActivities;

      if (formData.smoking === "SI") {
        worksheet.getCell("C43").value = "X";
        worksheet.getCell("D43").value = "";
      } else if (formData.smoking === "NO") {
        worksheet.getCell("C43").value = "";
        worksheet.getCell("D43").value = "X";
      }
      worksheet.getCell("E43").value = formData.smokingTime;
      worksheet.getCell("G43").value = formData.smokingAmount;
      worksheet.getCell("J43").value = formData.smokingEx;
      worksheet.getCell("M43").value = formData.smokingAbstinence;

      if (formData.alcohol === "SI") {
        worksheet.getCell("C44").value = "X";
        worksheet.getCell("D44").value = "";
      } else if (formData.alcohol === "NO") {
        worksheet.getCell("C44").value = "";
        worksheet.getCell("D44").value = "X";
      }
      worksheet.getCell("E44").value = formData.alcoholTime;
      worksheet.getCell("G44").value = formData.alcoholAmount;
      worksheet.getCell("J44").value = formData.alcoholEx;
      worksheet.getCell("M44").value = formData.alcoholAbstinence;

      if (formData.otherDrugs === "SI") {
        worksheet.getCell("C45").value = "X";
        worksheet.getCell("D45").value = "";
      } else if (formData.otherDrugs === "NO") {
        worksheet.getCell("C45").value = "";
        worksheet.getCell("D45").value = "X";
      }
      worksheet.getCell("E45").value = formData.otherDrugsTime;
      worksheet.getCell("G45").value = formData.otherDrugsAmount;
      worksheet.getCell("J45").value = formData.otherDrugsEx;
      worksheet.getCell("M45").value = formData.otherDrugsAbstinence;

      if (formData.physicalActivity === "SI") {
        worksheet.getCell("T43").value = "X";
        worksheet.getCell("U43").value = "";
      } else if (formData.physicalActivity === "NO") {
        worksheet.getCell("T43").value = "";
        worksheet.getCell("U43").value = "X";
      }
      worksheet.getCell("V43").value = formData.physicalActivityType;
      worksheet.getCell("X43").value = formData.physicalActivityTime;

      if (formData.medication === "SI") {
        worksheet.getCell("T45").value = "X";
        worksheet.getCell("U45").value = "";
      } else if (formData.medication === "NO") {
        worksheet.getCell("T45").value = "";
        worksheet.getCell("U45").value = "X";
      }

      worksheet.getCell("V45").value = formData.medicationType;
      worksheet.getCell("X45").value = formData.medicationAmount;

      let currentRowF = 51;
      formData.previousJobs.forEach((job, index) => {
        if (index < 5) {
          worksheet.getCell(`A${currentRowF}`).value = job.company;
          worksheet.getCell(`F${currentRowF}`).value = job.workTime;
          worksheet.getCell(`J${currentRowF}`).value = job.activities;
          worksheet.getCell(`O${currentRowF}`).value = job.physicalRisk
            ? "X"
            : "";
          worksheet.getCell(`P${currentRowF}`).value = job.mechanicalRisk
            ? "X"
            : "";
          worksheet.getCell(`Q${currentRowF}`).value = job.chemicalRisk
            ? "X"
            : "";
          worksheet.getCell(`R${currentRowF}`).value = job.biologicalRisk
            ? "X"
            : "";
          worksheet.getCell(`S${currentRowF}`).value = job.ergonomicRisk
            ? "X"
            : "";
          worksheet.getCell(`T${currentRowF}`).value = job.psychosocialRisk
            ? "X"
            : "";
          worksheet.getCell(`U${currentRowF}`).value = job.preventiveMeasures;

          currentRowF++;
        }
      });

      let currentRowG = 59;
      formData.currentRisks.forEach((risk, index) => {
        if (index < 7) {
          worksheet.getCell(`A${currentRowG}`).value = risk.position;
          worksheet.getCell(`E${currentRowG}`).value = risk.risks;
          worksheet.getCell(`J${currentRowG}`).value = risk.preventiveMeasures;

          currentRowG++;
        }
      });
      worksheet.getCell("A70").value = formData.menarche;
      worksheet.getCell("D70").value = formData.cycles;
      worksheet.getCell("F70").value = formData.lastMenstruation;
      worksheet.getCell("H70").value = formData.pregnancies;
      worksheet.getCell("K70").value = formData.births;
      worksheet.getCell("N70").value = formData.cesareans;
      worksheet.getCell("Q70").value = formData.abortions;
      worksheet.getCell("S70").value = formData.childrenAlive;
      worksheet.getCell("T70").value = formData.childrenDeceased;
      worksheet.getCell("V70").value = formData.activeSexLife;
      if (formData.activeSexLife === "SI") {
        worksheet.getCell("V70").value = "X";
        worksheet.getCell("W70").value = "";
      } else if (formData.activeSexLife === "NO") {
        worksheet.getCell("V70").value = "";
        worksheet.getCell("W70").value = "X";
      }
      if (formData.contraceptionMethod) {
        worksheet.getCell("X70").value = "X";
        worksheet.getCell("Y70").value = "";
        worksheet.getCell("Z70").value = formData.contraceptionMethod;
      } else if (!formData.contraceptionMethod) {
        worksheet.getCell("X70").value = "";
        worksheet.getCell("Y70").value = "X";
      }

      worksheet.getCell("D72").value = formData.papTestDate;
      worksheet.getCell("D72").value = formData.papTestResult;
      worksheet.getCell("D73").value = formData.colposcopyDate;
      worksheet.getCell("D73").value = formData.colposcopyResult;
      worksheet.getCell("S72").value = formData.breastUltrasoundDate;
      worksheet.getCell("S72").value = formData.breastUltrasoundResult;
      worksheet.getCell("S73").value = formData.mammographyDate;
      worksheet.getCell("S73").value = formData.mammographyResult;

      if (formData.prostateCheck === "SI") {
        worksheet.getCell("D78").value = formData.prostateCheckDate;
        worksheet.getCell("F78").value = formData.prostateCheckResult;
      }
      if (formData.maleContraception) {
        worksheet.getCell("R78").value = "X";
      } else {
        worksheet.getCell("S78").value = "X";
      }
      worksheet.getCell("T78").value = formData.maleContraception;
      worksheet.getCell("W78").value = formData.maleChildrenAlive;
      worksheet.getCell("Y78").value = formData.maleChildrenDeceased;

      worksheet.getCell("A82").value = formData.bloodPressure;
      worksheet.getCell("C82").value = formData.temperature;
      worksheet.getCell("F82").value = formData.heartRate;
      worksheet.getCell("I82").value = formData.oxygenSaturation;
      worksheet.getCell("M82").value = formData.respiratoryRate;
      worksheet.getCell("Q82").value = formData.weight;
      worksheet.getCell("S82").value = formData.height;
      worksheet.getCell("T82").value = formData.bmi;
      worksheet.getCell("W82").value = formData.abdominalCircumference;

      worksheet.getCell("E85").value = formData.sensoryOrgans;
      worksheet.getCell("E86").value = formData.respiratorySystem;
      worksheet.getCell("E87").value = formData.cardiovascularSystem;
      worksheet.getCell("E89").value = formData.genitourinarySystem;
      worksheet.getCell("E90").value = formData.musculoskeletalSystem;
      worksheet.getCell("E91").value = formData.endocrineSystem;
      worksheet.getCell("E92").value = formData.hemolymphaticSystem;
      worksheet.getCell("E93").value = formData.nervousSystem;

      worksheet.getCell("C97").value = formData.scars === "CP" ? "X" : "";
      worksheet.getCell("D97").value = formData.scars === "SP" ? "X" : "";
      worksheet.getCell("C98").value = formData.tattoos === "CP" ? "X" : "";
      worksheet.getCell("D98").value = formData.tattoos === "SP" ? "X" : "";
      worksheet.getCell("C99").value =
        formData.skinAppendages === "CP" ? "X" : "";
      worksheet.getCell("D99").value =
        formData.skinAppendages === "SP" ? "X" : "";

      worksheet.getCell("G97").value =
        formData.externalAuditoryCanal === "CP" ? "X" : "";
      worksheet.getCell("I97").value =
        formData.externalAuditoryCanal === "SP" ? "X" : "";
      worksheet.getCell("G98").value = formData.auricle === "CP" ? "X" : "";
      worksheet.getCell("I98").value = formData.auricle === "SP" ? "X" : "";
      worksheet.getCell("G99").value = formData.tympanum === "CP" ? "X" : "";
      worksheet.getCell("I99").value = formData.tympanum === "SP" ? "X" : "";

      worksheet.getCell("O97").value = formData.septum === "CP" ? "X" : "";
      worksheet.getCell("Q97").value = formData.septum === "SP" ? "X" : "";
      worksheet.getCell("O98").value = formData.turbinates === "CP" ? "X" : "";
      worksheet.getCell("Q98").value = formData.turbinates === "SP" ? "X" : "";
      worksheet.getCell("O99").value =
        formData.mucousMembranes === "CP" ? "X" : "";
      worksheet.getCell("Q99").value =
        formData.mucousMembranes === "SP" ? "X" : "";
      worksheet.getCell("O100").value =
        formData.paranasalSinuses === "CP" ? "X" : "";
      worksheet.getCell("Q100").value =
        formData.paranasalSinuses === "SP" ? "X" : "";

      worksheet.getCell("C100").value = formData.eyelids === "CP" ? "X" : "";
      worksheet.getCell("D100").value = formData.eyelids === "SP" ? "X" : "";
      worksheet.getCell("C101").value =
        formData.conjunctiva === "CP" ? "X" : "";
      worksheet.getCell("D101").value =
        formData.conjunctiva === "SP" ? "X" : "";
      worksheet.getCell("C102").value = formData.pupils === "CP" ? "X" : "";
      worksheet.getCell("D102").value = formData.pupils === "SP" ? "X" : "";
      worksheet.getCell("C103").value = formData.cornea === "CP" ? "X" : "";
      worksheet.getCell("D103").value = formData.cornea === "SP" ? "X" : "";
      worksheet.getCell("C104").value = formData.mobility === "CP" ? "X" : "";
      worksheet.getCell("D104").value = formData.mobility === "SP" ? "X" : "";

      worksheet.getCell("G100").value = formData.lips === "CP" ? "X" : "";
      worksheet.getCell("I100").value = formData.lips === "SP" ? "X" : "";
      worksheet.getCell("G101").value = formData.tongue === "CP" ? "X" : "";
      worksheet.getCell("I101").value = formData.tongue === "SP" ? "X" : "";
      worksheet.getCell("G102").value = formData.pharynx === "CP" ? "X" : "";
      worksheet.getCell("I102").value = formData.pharynx === "SP" ? "X" : "";
      worksheet.getCell("G103").value = formData.tonsils === "CP" ? "X" : "";
      worksheet.getCell("I103").value = formData.tonsils === "SP" ? "X" : "";
      worksheet.getCell("G104").value = formData.dentition === "CP" ? "X" : "";
      worksheet.getCell("I104").value = formData.dentition === "SP" ? "X" : "";

      worksheet.getCell("O101").value = formData.thyroid === "CP" ? "X" : "";
      worksheet.getCell("Q101").value = formData.thyroid === "SP" ? "X" : "";
      worksheet.getCell("O102").value =
        formData.neckMobility === "CP" ? "X" : "";
      worksheet.getCell("Q102").value =
        formData.neckMobility === "SP" ? "X" : "";

      worksheet.getCell("T97").value = formData.lungs === "CP" ? "X" : "";
      worksheet.getCell("U97").value = formData.lungs === "SP" ? "X" : "";
      worksheet.getCell("T98").value = formData.ribCage === "CP" ? "X" : "";
      worksheet.getCell("U98").value = formData.ribCage === "SP" ? "X" : "";
      worksheet.getCell("O103").value = formData.breasts === "CP" ? "X" : "";
      worksheet.getCell("Q103").value = formData.breasts === "SP" ? "X" : "";
      worksheet.getCell("O104").value = formData.heart === "CP" ? "X" : "";
      worksheet.getCell("Q104").value = formData.heart === "SP" ? "X" : "";

      worksheet.getCell("T99").value = formData.viscera === "CP" ? "X" : "";
      worksheet.getCell("U99").value = formData.viscera === "SP" ? "X" : "";
      worksheet.getCell("T100").value =
        formData.abdominalWall === "CP" ? "X" : "";
      worksheet.getCell("U100").value =
        formData.abdominalWall === "SP" ? "X" : "";
      worksheet.getCell("T101").value =
        formData.flexibility === "CP" ? "X" : "";
      worksheet.getCell("U101").value =
        formData.flexibility === "SP" ? "X" : "";

      worksheet.getCell("Y97").value = formData.pelvis === "CP" ? "X" : "";
      worksheet.getCell("Z97").value = formData.pelvis === "SP" ? "X" : "";
      worksheet.getCell("Y98").value = formData.genitals === "CP" ? "X" : "";
      worksheet.getCell("Z98").value = formData.genitals === "SP" ? "X" : "";

      worksheet.getCell("Y99").value = formData.vascular === "CP" ? "X" : "";
      worksheet.getCell("Z99").value = formData.vascular === "SP" ? "X" : "";
      worksheet.getCell("Y100").value = formData.upperLimbs === "CP" ? "X" : "";
      worksheet.getCell("Z100").value = formData.upperLimbs === "SP" ? "X" : "";
      worksheet.getCell("Y101").value = formData.lowerLimbs === "CP" ? "X" : "";
      worksheet.getCell("Z101").value = formData.lowerLimbs === "SP" ? "X" : "";

      worksheet.getCell("T102").value = formData.deviation === "CP" ? "X" : "";
      worksheet.getCell("U102").value = formData.deviation === "SP" ? "X" : "";
      worksheet.getCell("T104").value = formData.pain === "CP" ? "X" : "";
      worksheet.getCell("U104").value = formData.pain === "SP" ? "X" : "";

      worksheet.getCell("Y102").value = formData.strength === "CP" ? "X" : "";
      worksheet.getCell("Z102").value = formData.strength === "SP" ? "X" : "";
      worksheet.getCell("Y103").value =
        formData.sensitivity === "CP" ? "X" : "";
      worksheet.getCell("Z103").value =
        formData.sensitivity === "SP" ? "X" : "";
      worksheet.getCell("Y104").value = formData.gait === "CP" ? "X" : "";
      worksheet.getCell("Z104").value = formData.gait === "SP" ? "X" : "";
      worksheet.getCell("Y105").value = formData.reflexes === "CP" ? "X" : "";
      worksheet.getCell("Z105").value = formData.reflexes === "SP" ? "X" : "";

      worksheet.getCell("A107").value = formData.pathologicalFindings;

      worksheet.getCell("A115").value = formData.examType;
      worksheet.getCell("F115").value = formData.examDate2;
      worksheet.getCell("I115").value = formData.examResult;
      worksheet.getCell("C122").value = formData.examObservations;

      worksheet.getCell("B127").value = formData.diagnosis1;
      if (formData.diagnosis1Type === "CIE10") {
        worksheet.getCell("I127").value = formData.diagnosis1Code;
      } else if (formData.diagnosis1Type === "OIT") {
        worksheet.getCell("M127").value = formData.diagnosis1Code;
      }
      worksheet.getCell("Q127").value =
        formData.diagnosis1Condition === "PRESUNTIVO" ? "X" : "";
      worksheet.getCell("S127").value =
        formData.diagnosis1Condition === "DEF. INICIAL" ? "X" : "";
      worksheet.getCell("V127").value =
        formData.diagnosis1Condition === "DEF. INICIAL C.L." ? "X" : "";
      worksheet.getCell("X127").value =
        formData.diagnosis1Condition === "DEF. CONTROL" ? "X" : "";

      worksheet.getCell("B128").value = formData.diagnosis2;
      if (formData.diagnosis2Type === "CIE10") {
        worksheet.getCell("I128").value = formData.diagnosis2Code;
      } else if (formData.diagnosis2Type === "OIT") {
        worksheet.getCell("M128").value = formData.diagnosis2Code;
      }
      worksheet.getCell("Q128").value =
        formData.diagnosis2Condition === "PRESUNTIVO" ? "X" : "";
      worksheet.getCell("S128").value =
        formData.diagnosis2Condition === "DEF. INICIAL" ? "X" : "";
      worksheet.getCell("V128").value =
        formData.diagnosis2Condition === "DEF. INICIAL C.L." ? "X" : "";
      worksheet.getCell("X128").value =
        formData.diagnosis2Condition === "DEF. CONTROL" ? "X" : "";

      worksheet.getCell("B129").value = formData.diagnosis3;
      if (formData.diagnosis3Type === "CIE10") {
        worksheet.getCell("I129").value = formData.diagnosis3Code;
      } else if (formData.diagnosis3Type === "OIT") {
        worksheet.getCell("M129").value = formData.diagnosis3Code;
      }
      worksheet.getCell("Q129").value =
        formData.diagnosis3Condition === "PRESUNTIVO" ? "X" : "";
      worksheet.getCell("S129").value =
        formData.diagnosis3Condition === "DEF. INICIAL" ? "X" : "";
      worksheet.getCell("V129").value =
        formData.diagnosis3Condition === "DEF. INICIAL C.L." ? "X" : "";
      worksheet.getCell("X129").value =
        formData.diagnosis3Condition === "DEF. CONTROL" ? "X" : "";

      worksheet.getCell("B130").value = formData.diagnosis4;
      if (formData.diagnosis4Type === "CIE10") {
        worksheet.getCell("I130").value = formData.diagnosis4Code;
      } else if (formData.diagnosis4Type === "OIT") {
        worksheet.getCell("M130").value = formData.diagnosis4Code;
      }
      worksheet.getCell("Q130").value =
        formData.diagnosis4Condition === "PRESUNTIVO" ? "X" : "";
      worksheet.getCell("S130").value =
        formData.diagnosis4Condition === "DEF. INICIAL" ? "X" : "";
      worksheet.getCell("V130").value =
        formData.diagnosis4Condition === "DEF. INICIAL C.L." ? "X" : "";
      worksheet.getCell("X130").value =
        formData.diagnosis4Condition === "DEF. CONTROL" ? "X" : "";

      worksheet.getCell("B131").value = formData.diagnosis5;
      if (formData.diagnosis5Type === "CIE10") {
        worksheet.getCell("I131").value = formData.diagnosis5Code;
      } else if (formData.diagnosis5Type === "OIT") {
        worksheet.getCell("M131").value = formData.diagnosis5Code;
      }
      worksheet.getCell("Q131").value =
        formData.diagnosis5Condition === "PRESUNTIVO" ? "X" : "";
      worksheet.getCell("S131").value =
        formData.diagnosis5Condition === "DEF. INICIAL" ? "X" : "";
      worksheet.getCell("V131").value =
        formData.diagnosis5Condition === "DEF. INICIAL C.L." ? "X" : "";
      worksheet.getCell("X131").value =
        formData.diagnosis5Condition === "DEF. CONTROL" ? "X" : "";

      worksheet.getCell("E134").value = formData.aptitude === "APTO" ? "X" : "";
      worksheet.getCell("K134").value =
        formData.aptitude === "OBSERVACION" ? "X" : "";
      worksheet.getCell("S134").value =
        formData.aptitude === "LIMITACIONES" ? "X" : "";
      worksheet.getCell("Y134").value =
        formData.aptitude === "NO_APTO" ? "X" : "";
      worksheet.getCell("E135").value = formData.observationType;
      worksheet.getCell("E136").value = formData.limitationType;

      worksheet.getCell("A139").value = formData.recommendations;

      worksheet.getCell("B147").value = formData.attentionDate;
      worksheet.getCell("E147").value = formData.attentionTime;
      worksheet.getCell("G147").value = formData.professionalName;
      worksheet.getCell("O147").value = formData.professionalCode;

      let examRow = 115; // Ajusta según la posición en tu Excel
      exams.forEach((exam, index) => {
        if (index < 4) {
          // Limitar a 4 exámenes máximo, ajustar según necesidad
          worksheet.getCell(`A${examRow}`).value = exam.type;
          worksheet.getCell(`F${examRow}`).value = exam.date;
          worksheet.getCell(`I${examRow}`).value = exam.result;
          examRow++;
        }
      });

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Historia_Medica_${formData.surnames}_${formData.names}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error al exportar a Excel:", error);
      alert(
        "Ocurrió un error al generar el documento. Por favor, intente nuevamente.",
      );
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
    <div className="min-h-screen bg-gradient-to-br from-medical-gray-50 via-white to-medical-blue-light/20 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white/95 backdrop-blur-sm shadow-medical border-b border-medical-gray-200 rounded-lg mb-6 p-4">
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
          <Card className="border-medical-gray-200 shadow-medical bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-medical-green-light/20 to-medical-blue-light/20 border-b border-medical-gray-200">
              <CardTitle className="text-medical-green-dark">
                A. IDENTIFICACIÓN DE LA INSTITUCIÓN - EMPRESA Y USUARIO (A)
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  1. INSTITUCIÓN DEL SISTEMA
                </Label>
                <Input
                  type="text"
                  name="systemInstitution"
                  value={formData.systemInstitution}
                  onChange={handleChange}
                  className="border-medical-gray-300 focus:border-medical-green"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  2. ESTABLECIMIENTO DE SALUD-EMPRESA
                </Label>
                <Input
                  type="text"
                  name="healthEstablishment"
                  value={formData.healthEstablishment}
                  onChange={handleChange}
                  className="border-medical-gray-300 focus:border-medical-green"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  3. UNICODIGO
                </Label>
                <Input
                  type="text"
                  name="unicodigo"
                  value={formData.unicodigo}
                  onChange={handleChange}
                  className="border-medical-gray-300 focus:border-medical-green"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  4. APELLIDOS
                </Label>
                <Input
                  type="text"
                  name="surnames"
                  value={formData.surnames}
                  onChange={handleChange}
                  className="border-medical-gray-300 focus:border-medical-green"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  5. NOMBRES
                </Label>
                <Input
                  type="text"
                  name="names"
                  value={formData.names}
                  onChange={handleChange}
                  className="border-medical-gray-300 focus:border-medical-green"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  6. SEXO
                </Label>
                <Select
                  name="gender"
                  value={formData.gender}
                  onValueChange={(value) =>
                    setFormData((p: any) => ({ ...p, gender: value }))
                  }
                  required
                >
                  <SelectTrigger className="border-medical-gray-300 focus:border-medical-green">
                    <SelectValue placeholder="Seleccione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="F">Femenino</SelectItem>
                    <SelectItem value="M">Masculino</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  7. CÉDULA DE IDENTIDAD
                </Label>
                <Input
                  type="text"
                  name="idNumber"
                  value={formData.idNumber}
                  onChange={handleChange}
                  className="border-medical-gray-300 focus:border-medical-green"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  8. FECHA DEL EXAMEN
                </Label>
                <Input
                  type="date"
                  name="examDate"
                  value={formData.examDate}
                  onChange={handleChange}
                  className="border-medical-gray-300 focus:border-medical-green"
                  required
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-medical-gray-200 shadow-medical bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-medical-green-light/20 to-medical-blue-light/20 border-b border-medical-gray-200">
              <CardTitle className="text-medical-green-dark">
                B. DATOS ADICIONALES DEL USUARIO (A)
              </CardTitle>
              <CardDescription>
                INFORMACIÓN RECOLECTADA POR EL PROFESIONAL DE SALUD
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  1. EDAD
                </Label>
                <Input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  className="border-medical-gray-300 focus:border-medical-green"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  2. RELIGIÓN
                </Label>
                <Select
                  name="religion"
                  value={formData.religion}
                  onValueChange={(value) => {
                    setFormData((prev) => ({
                      ...prev,
                      religion: value,
                    }));
                  }}
                >
                  <SelectTrigger className="border-medical-gray-300 focus:border-medical-green">
                    <SelectValue placeholder="Seleccionar religión" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Católico">Católico</SelectItem>
                    <SelectItem value="Cristiano">Cristiano</SelectItem>
                    <SelectItem value="Musulmán">Musulmán</SelectItem>
                    <SelectItem value="Judío">Judío</SelectItem>
                    <SelectItem value="Budista">Budista</SelectItem>
                    <SelectItem value="Hindú">Hindú</SelectItem>
                    <SelectItem value="Ateo">Ateo</SelectItem>
                    <SelectItem value="Agnóstico">Agnóstico</SelectItem>
                    <SelectItem value="Otra">Otra</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  3. GRUPO SANGUÍNEO
                </Label>
                <Select
                  name="bloodType"
                  value={formData.bloodType}
                  onValueChange={(value) =>
                    setFormData({ ...formData, bloodType: value })
                  }
                >
                  <SelectTrigger className="border-medical-gray-300 focus:border-medical-green">
                    <SelectValue placeholder="Seleccione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="A+">A+</SelectItem>
                    <SelectItem value="A-">A-</SelectItem>
                    <SelectItem value="B+">B+</SelectItem>
                    <SelectItem value="B-">B-</SelectItem>
                    <SelectItem value="AB+">AB+</SelectItem>
                    <SelectItem value="AB-">AB-</SelectItem>
                    <SelectItem value="O+">O+</SelectItem>
                    <SelectItem value="O-">O-</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  4. LATERALIDAD
                </Label>
                <Select
                  name="laterality"
                  value={formData.laterality}
                  onValueChange={(value) =>
                    setFormData({ ...formData, laterality: value })
                  }
                >
                  <SelectTrigger className="border-medical-gray-300 focus:border-medical-green">
                    <SelectValue placeholder="Seleccione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Diestro">Diestro</SelectItem>
                    <SelectItem value="Zurdo">Zurdo</SelectItem>
                    <SelectItem value="Ambidiestro">Ambidiestro</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  5. ORIENTACIÓN SEXUAL
                </Label>
                <Select
                  name="sexualOrientation"
                  value={formData.sexualOrientation}
                  onValueChange={(value) =>
                    setFormData({ ...formData, sexualOrientation: value })
                  }
                >
                  <SelectTrigger className="border-medical-gray-300 focus:border-medical-green">
                    <SelectValue placeholder="Seleccione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Heterosexual">Heterosexual</SelectItem>
                    <SelectItem value="Homosexual">Homosexual</SelectItem>
                    <SelectItem value="Bisexual">Bisexual</SelectItem>
                    <SelectItem value="Otra">Otra</SelectItem>
                    <SelectItem value="Prefiero no decir">
                      Prefiero no decir
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  6. ESTADO CIVIL
                </Label>
                <Select
                  name="maritalStatus"
                  value={formData.maritalStatus}
                  onValueChange={(value) =>
                    setFormData({ ...formData, maritalStatus: value })
                  }
                >
                  <SelectTrigger className="border-medical-gray-300 focus:border-medical-green">
                    <SelectValue placeholder="Seleccione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Soltero">Soltero</SelectItem>
                    <SelectItem value="Casado">Casado</SelectItem>
                    <SelectItem value="Divorciado">Divorciado</SelectItem>
                    <SelectItem value="Viudo">Viudo</SelectItem>
                    <SelectItem value="Unión libre">Unión libre</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  7. NIVEL DE ESTUDIO
                </Label>
                <Select
                  name="educationLevel"
                  value={formData.educationLevel}
                  onValueChange={(value) =>
                    setFormData({ ...formData, educationLevel: value })
                  }
                >
                  <SelectTrigger className="border-medical-gray-300 focus:border-medical-green">
                    <SelectValue placeholder="Seleccione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Primaria">Primaria</SelectItem>
                    <SelectItem value="Secundaria">Secundaria</SelectItem>
                    <SelectItem value="Técnico">Técnico</SelectItem>
                    <SelectItem value="Tecnólogo">Tecnólogo</SelectItem>
                    <SelectItem value="Universitario">Universitario</SelectItem>
                    <SelectItem value="Posgrado">Posgrado</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  8. TIPO DE DISCAPACIDAD
                </Label>
                <Select
                  name="disabilityType"
                  value={formData.disabilityType}
                  onValueChange={(value) =>
                    setFormData({ ...formData, disabilityType: value })
                  }
                >
                  <SelectTrigger className="border-medical-gray-300 focus:border-medical-green">
                    <SelectValue placeholder="Seleccione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ninguna">Ninguna</SelectItem>
                    <SelectItem value="Física">Física</SelectItem>
                    <SelectItem value="Visual">Visual</SelectItem>
                    <SelectItem value="Auditiva">Auditiva</SelectItem>
                    <SelectItem value="Intelectual">Intelectual</SelectItem>
                    <SelectItem value="Psicosocial">Psicosocial</SelectItem>
                    <SelectItem value="Otra">Otra</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  9. CARGO / OCUPACIÓN
                </Label>
                <Input
                  type="text"
                  name="occupation"
                  value={formData.occupation}
                  onChange={handleChange}
                  className="border-medical-gray-300 focus:border-medical-green"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label className="text-medical-gray-700 font-medium">
                  10. AREA DE TRABAJO
                </Label>
                <Input
                  type="text"
                  name="workArea"
                  value={formData.workArea}
                  onChange={handleChange}
                  className="border-medical-gray-300 focus:border-medical-green"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label className="text-medical-gray-700 font-medium">
                  11. ACTIVIDADES RELEVANTES AL CARGO A OCUPAR
                </Label>
                <Textarea
                  name="relevantActivities"
                  value={formData.relevantActivities}
                  onChange={handleChange}
                  className="border-medical-gray-300 focus:border-medical-green min-h-20"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-medical-gray-200 shadow-medical bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-medical-green-light/20 to-medical-blue-light/20 border-b border-medical-gray-200">
              <CardTitle className="text-medical-green-dark">
                C. ANTECEDENTES PATOLÓGICOS
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  1. ANTECEDENTES PERSONALES (INCLUIR ANTECEDENTES ALÉRGICOS,
                  QUIRÚRGICOS, PSICOLÓGICOS)
                </Label>
                <Textarea
                  name="personalHistory"
                  value={formData.personalHistory}
                  onChange={handleChange}
                  className="border-medical-gray-300 focus:border-medical-green min-h-24"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  2. ANTECEDENTES FAMILIARES (DETALLAR EL PARENTESCO)
                </Label>
                <Textarea
                  name="familyHistory"
                  value={formData.familyHistory}
                  onChange={handleChange}
                  className="border-medical-gray-300 focus:border-medical-green min-h-24"
                />
              </div>

              <div className="space-y-4 p-4 bg-medical-gray-50 rounded-lg">
                <Label className="text-medical-gray-700 font-medium">
                  3. ACCIDENTES DE TRABAJO (DESCRIPCIÓN)
                </Label>
                <Textarea
                  name="workAccidentDescription"
                  value={formData.workAccidentDescription}
                  onChange={handleChange}
                  className="border-medical-gray-300 focus:border-medical-green min-h-20"
                  placeholder="Describa el accidente de trabajo"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div className="space-y-2">
                    <Label className="text-medical-gray-700 font-medium">
                      FUE REPORTADO AL INSTITUTO DE SEGURIDAD SOCIAL
                      CORRESPONDIENTE
                    </Label>
                    <div className="flex space-x-4">
                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          id="accidentYes"
                          name="workAccidentReported"
                          value="SI"
                          checked={formData.workAccidentReported === "SI"}
                          onChange={handleChange}
                          className="text-medical-green focus:ring-medical-green"
                        />
                        <Label htmlFor="accidentYes" className="cursor-pointer">
                          SI
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          id="accidentNo"
                          name="workAccidentReported"
                          value="NO"
                          checked={formData.workAccidentReported === "NO"}
                          onChange={handleChange}
                          className="text-medical-green focus:ring-medical-green"
                        />
                        <Label htmlFor="accidentNo" className="cursor-pointer">
                          NO
                        </Label>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-medical-gray-700 font-medium">
                      ESPECIFICAR:
                    </Label>
                    <Input
                      type="text"
                      name="workAccidentSpecification"
                      value={formData.workAccidentSpecification}
                      onChange={handleChange}
                      className="border-medical-gray-300 focus:border-medical-green"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-medical-gray-700 font-medium">
                      FECHA (dd/mm/aaaa)
                    </Label>
                    <Input
                      type="date"
                      name="workAccidentDate"
                      value={formData.workAccidentDate}
                      onChange={handleChange}
                      className="border-medical-gray-300 focus:border-medical-green"
                    />
                  </div>
                </div>

                <div className="space-y-2 mt-4">
                  <Label className="text-medical-gray-700 font-medium">
                    Observaciones:
                  </Label>
                  <Textarea
                    name="workAccidentObservations"
                    value={formData.workAccidentObservations}
                    onChange={handleChange}
                    className="border-medical-gray-300 focus:border-medical-green"
                    placeholder="Observaciones adicionales"
                  />
                </div>
              </div>

              <div className="space-y-4 p-4 bg-medical-gray-50 rounded-lg">
                <Label className="text-medical-gray-700 font-medium">
                  4. ENFERMEDADES PROFESIONALES U OCUPACIONALES (INCLUIR CODIGO
                  OIT)
                </Label>
                <Textarea
                  name="occupationalDiseaseDescription"
                  value={formData.occupationalDiseaseDescription}
                  onChange={handleChange}
                  className="border-medical-gray-300 focus:border-medical-green min-h-20"
                  placeholder="Describa las enfermedades profesionales u ocupacionales"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div className="space-y-2">
                    <Label className="text-medical-gray-700 font-medium">
                      FUE REPORTADO AL INSTITUTO DE SEGURIDAD SOCIAL
                      CORRESPONDIENTE
                    </Label>
                    <div className="flex space-x-4">
                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          id="diseaseYes"
                          name="occupationalDiseaseReported"
                          value="SI"
                          checked={
                            formData.occupationalDiseaseReported === "SI"
                          }
                          onChange={handleChange}
                          className="text-medical-green focus:ring-medical-green"
                        />
                        <Label htmlFor="diseaseYes" className="cursor-pointer">
                          SI
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input
                          type="radio"
                          id="diseaseNo"
                          name="occupationalDiseaseReported"
                          value="NO"
                          checked={
                            formData.occupationalDiseaseReported === "NO"
                          }
                          onChange={handleChange}
                          className="text-medical-green focus:ring-medical-green"
                        />
                        <Label htmlFor="diseaseNo" className="cursor-pointer">
                          NO
                        </Label>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-medical-gray-700 font-medium">
                      ESPECIFICAR:
                    </Label>
                    <Input
                      type="text"
                      name="occupationalDiseaseSpecification"
                      value={formData.occupationalDiseaseSpecification}
                      onChange={handleChange}
                      className="border-medical-gray-300 focus:border-medical-green"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-medical-gray-700 font-medium">
                      FECHA (dd/mm/aaaa)
                    </Label>
                    <Input
                      type="date"
                      name="occupationalDiseaseDate"
                      value={formData.occupationalDiseaseDate}
                      onChange={handleChange}
                      className="border-medical-gray-300 focus:border-medical-green"
                    />
                  </div>
                </div>

                <div className="space-y-2 mt-4">
                  <Label className="text-medical-gray-700 font-medium">
                    Observaciones:
                  </Label>
                  <Textarea
                    name="occupationalDiseaseObservations"
                    value={formData.occupationalDiseaseObservations}
                    onChange={handleChange}
                    className="border-medical-gray-300 focus:border-medical-green"
                    placeholder="Observaciones adicionales"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  5. ENFERMEDADES COMUNES DE IMPORTANCIA PARA EL CARGO A OCUPAR
                  (INCLUIR CÓDIGO CIE)
                </Label>
                <Textarea
                  name="commonDiseases"
                  value={formData.commonDiseases}
                  onChange={handleChange}
                  className="border-medical-gray-300 focus:border-medical-green min-h-20"
                />

                <div className="space-y-2 mt-2">
                  <Label className="text-medical-gray-700 font-medium">
                    Observaciones:
                  </Label>
                  <Textarea
                    name="commonDiseasesObservations"
                    value={formData.commonDiseasesObservations}
                    onChange={handleChange}
                    className="border-medical-gray-300 focus:border-medical-green"
                    placeholder="Observaciones adicionales"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-medical-gray-200 shadow-medical bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-medical-green-light/20 to-medical-blue-light/20 border-b border-medical-gray-200">
              <CardTitle className="text-medical-green-dark">
                D. ACTIVIDADES EXTRAS LABORALES
              </CardTitle>
              <CardDescription>
                COLOCAR TRABAJOS EXTRAS, DEPORTES U OTRAS ACTIVIDADES
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <Textarea
                name="extracurricularActivities"
                value={formData.extracurricularActivities}
                onChange={handleChange}
                className="border-medical-gray-300 focus:border-medical-green min-h-24"
                placeholder="Describa las actividades extracurriculares, trabajos extras, deportes u otras actividades"
              />
            </CardContent>
          </Card>

          <Card className="border-medical-gray-200 shadow-medical bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-medical-green-light/20 to-medical-blue-light/20 border-b border-medical-gray-200">
              <CardTitle className="text-medical-green-dark">
                E. HABITOS TÓXICOS / ESTILO DE VIDA
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-6 gap-4 p-4 bg-medical-gray-50 rounded-lg">
                <div className="font-medium text-medical-gray-700">
                  HÁBITOS TÓXICOS
                </div>
                <div className="font-medium text-medical-gray-700">SI/NO</div>
                <div className="font-medium text-medical-gray-700">
                  TIEMPO CONSUMO
                </div>
                <div className="font-medium text-medical-gray-700">
                  CANTIDAD
                </div>
                <div className="font-medium text-medical-gray-700">
                  EXCONSUMIDOR
                </div>
                <div className="font-medium text-medical-gray-700">
                  TIEMPO ABSTINENCIA
                </div>

                <div>TABACO</div>
                <div>
                  <Select
                    name="smoking"
                    value={formData.smoking}
                    onValueChange={(value) =>
                      setFormData({ ...formData, smoking: value })
                    }
                  >
                    <SelectTrigger className="border-medical-gray-300">
                      <SelectValue placeholder="-" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SI">SI</SelectItem>
                      <SelectItem value="NO">NO</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Input
                    name="smokingTime"
                    value={formData.smokingTime}
                    onChange={handleChange}
                    className="border-medical-gray-300"
                  />
                </div>
                <div>
                  <Input
                    name="smokingAmount"
                    value={formData.smokingAmount}
                    onChange={handleChange}
                    className="border-medical-gray-300"
                  />
                </div>
                <div>
                  <Select
                    name="smokingEx"
                    value={formData.smokingEx}
                    onValueChange={(value) =>
                      setFormData({ ...formData, smokingEx: value })
                    }
                  >
                    <SelectTrigger className="border-medical-gray-300">
                      <SelectValue placeholder="-" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SI">SI</SelectItem>
                      <SelectItem value="NO">NO</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Input
                    name="smokingAbstinence"
                    value={formData.smokingAbstinence}
                    onChange={handleChange}
                    className="border-medical-gray-300"
                  />
                </div>

                <div>ALCOHOL</div>
                <div>
                  <Select
                    name="alcohol"
                    value={formData.alcohol}
                    onValueChange={(value) =>
                      setFormData({ ...formData, alcohol: value })
                    }
                  >
                    <SelectTrigger className="border-medical-gray-300">
                      <SelectValue placeholder="-" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SI">SI</SelectItem>
                      <SelectItem value="NO">NO</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Input
                    name="alcoholTime"
                    value={formData.alcoholTime}
                    onChange={handleChange}
                    className="border-medical-gray-300"
                  />
                </div>
                <div>
                  <Input
                    name="alcoholAmount"
                    value={formData.alcoholAmount}
                    onChange={handleChange}
                    className="border-medical-gray-300"
                  />
                </div>
                <div>
                  <Select
                    name="alcoholEx"
                    value={formData.alcoholEx}
                    onValueChange={(value) =>
                      setFormData({ ...formData, alcoholEx: value })
                    }
                  >
                    <SelectTrigger className="border-medical-gray-300">
                      <SelectValue placeholder="-" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SI">SI</SelectItem>
                      <SelectItem value="NO">NO</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Input
                    name="alcoholAbstinence"
                    value={formData.alcoholAbstinence}
                    onChange={handleChange}
                    className="border-medical-gray-300"
                  />
                </div>

                <div>OTRAS DROGAS</div>
                <div>
                  <Select
                    name="otherDrugs"
                    value={formData.otherDrugs}
                    onValueChange={(value) =>
                      setFormData({ ...formData, otherDrugs: value })
                    }
                  >
                    <SelectTrigger className="border-medical-gray-300">
                      <SelectValue placeholder="-" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SI">SI</SelectItem>
                      <SelectItem value="NO">NO</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Input
                    name="otherDrugsTime"
                    value={formData.otherDrugsTime}
                    onChange={handleChange}
                    className="border-medical-gray-300"
                  />
                </div>
                <div>
                  <Input
                    name="otherDrugsAmount"
                    value={formData.otherDrugsAmount}
                    onChange={handleChange}
                    className="border-medical-gray-300"
                  />
                </div>
                <div>
                  <Select
                    name="otherDrugsEx"
                    value={formData.otherDrugsEx}
                    onValueChange={(value) =>
                      setFormData({ ...formData, otherDrugsEx: value })
                    }
                  >
                    <SelectTrigger className="border-medical-gray-300">
                      <SelectValue placeholder="-" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SI">SI</SelectItem>
                      <SelectItem value="NO">NO</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Input
                    name="otherDrugsAbstinence"
                    value={formData.otherDrugsAbstinence}
                    onChange={handleChange}
                    className="border-medical-gray-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-medical-gray-50 rounded-lg">
                <div className="font-medium text-medical-gray-700">
                  ESTILO DE VIDA
                </div>
                <div className="font-medium text-medical-gray-700">SI/NO</div>
                <div className="font-medium text-medical-gray-700">¿CUÁL?</div>
                <div className="font-medium text-medical-gray-700">
                  TIEMPO/CANTIDAD
                </div>

                <div>ACTIVIDAD FÍSICA</div>
                <div>
                  <Select
                    name="physicalActivity"
                    value={formData.physicalActivity}
                    onValueChange={(value) =>
                      setFormData({ ...formData, physicalActivity: value })
                    }
                  >
                    <SelectTrigger className="border-medical-gray-300">
                      <SelectValue placeholder="-" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SI">SI</SelectItem>
                      <SelectItem value="NO">NO</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Input
                    name="physicalActivityType"
                    value={formData.physicalActivityType}
                    onChange={handleChange}
                    className="border-medical-gray-300"
                    placeholder="Tipo de actividad"
                  />
                </div>
                <div>
                  <Input
                    name="physicalActivityTime"
                    value={formData.physicalActivityTime}
                    onChange={handleChange}
                    className="border-medical-gray-300"
                    placeholder="Tiempo"
                  />
                </div>

                <div>MEDICACIÓN HABITUAL</div>
                <div>
                  <Select
                    name="medication"
                    value={formData.medication}
                    onValueChange={(value) =>
                      setFormData({ ...formData, medication: value })
                    }
                  >
                    <SelectTrigger className="border-medical-gray-300">
                      <SelectValue placeholder="-" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SI">SI</SelectItem>
                      <SelectItem value="NO">NO</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Input
                    name="medicationType"
                    value={formData.medicationType}
                    onChange={handleChange}
                    className="border-medical-gray-300"
                    placeholder="Tipo de medicación"
                  />
                </div>
                <div>
                  <Input
                    name="medicationAmount"
                    value={formData.medicationAmount}
                    onChange={handleChange}
                    className="border-medical-gray-300"
                    placeholder="Cantidad"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-medical-gray-200 shadow-medical bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-medical-green-light/20 to-medical-blue-light/20 border-b border-medical-gray-200">
              <div className="flex justify-between items-center">
                <CardTitle className="text-medical-green-dark">
                  F. FACTORES DE RIESGO AL QUE SE EXPUSO EL TRABAJADOR
                </CardTitle>
                <Button
                  type="button"
                  onClick={addPreviousJob}
                  disabled={formData.previousJobs.length >= 5}
                  className="bg-medical-green hover:bg-medical-green-dark text-white"
                  size="sm"
                >
                  + Agregar Empresa
                </Button>
              </div>
              <CardDescription>
                Máximo 5 registros - {formData.previousJobs.length}/5
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              {formData.previousJobs.map((job, index) => (
                <div
                  key={index}
                  className="space-y-4 p-4 bg-medical-gray-50 rounded-lg border border-medical-gray-200"
                >
                  <div className="flex justify-between items-center">
                    <h4 className="font-medium text-medical-gray-700">
                      Empresa {index + 1}
                    </h4>
                    {formData.previousJobs.length > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => removePreviousJob(index)}
                        className="text-medical-red border-medical-red hover:bg-medical-red hover:text-white"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-medical-gray-700 font-medium">
                        1. EMPRESA
                      </Label>
                      <Input
                        type="text"
                        value={job.company}
                        onChange={(e) =>
                          updatePreviousJob(index, "company", e.target.value)
                        }
                        className="border-medical-gray-300 focus:border-medical-green"
                        placeholder={`Nombre de la empresa ${index + 1}`}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-medical-gray-700 font-medium">
                        2. TIEMPO DE TRABAJO
                      </Label>
                      <Input
                        type="text"
                        value={job.workTime}
                        onChange={(e) =>
                          updatePreviousJob(index, "workTime", e.target.value)
                        }
                        className="border-medical-gray-300 focus:border-medical-green"
                        placeholder="Ej: 2 años, 6 meses"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-medical-gray-700 font-medium">
                      3. ACTIVIDADES QUE DESEMPEÑABA
                    </Label>
                    <Textarea
                      value={job.activities}
                      onChange={(e) =>
                        updatePreviousJob(index, "activities", e.target.value)
                      }
                      className="border-medical-gray-300 focus:border-medical-green"
                      placeholder="Describa las actividades realizadas"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-medical-gray-700 font-medium">
                      4. FACTORES DE RIESGO
                    </Label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-white rounded-lg">
                      {[
                        { id: "physicalRisk", label: "FÍSICO" },
                        { id: "mechanicalRisk", label: "MECÁNICO" },
                        { id: "chemicalRisk", label: "QUÍMICO" },
                        { id: "biologicalRisk", label: "BIOLÓGICO" },
                        { id: "ergonomicRisk", label: "ERGONÓMICO" },
                        { id: "psychosocialRisk", label: "PSICOSOCIAL" },
                      ].map((risk) => (
                        <div
                          key={risk.id}
                          className="flex items-center space-x-2"
                        >
                          <input
                            type="checkbox"
                            id={`${risk.id}-${index}`}
                            checked={
                              job[risk.id as keyof typeof job] as boolean
                            }
                            onChange={(e) =>
                              updatePreviousJob(
                                index,
                                risk.id,
                                e.target.checked,
                              )
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <Label
                            htmlFor={`${risk.id}-${index}`}
                            className="cursor-pointer text-sm"
                          >
                            {risk.label}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-medical-gray-700 font-medium">
                      5. MEDIDAS PREVENTIVAS
                    </Label>
                    <Textarea
                      value={job.preventiveMeasures}
                      onChange={(e) =>
                        updatePreviousJob(
                          index,
                          "preventiveMeasures",
                          e.target.value,
                        )
                      }
                      className="border-medical-gray-300 focus:border-medical-green min-h-20"
                      placeholder="Describa las medidas preventivas implementadas"
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-medical-gray-200 shadow-medical bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-medical-green-light/20 to-medical-blue-light/20 border-b border-medical-gray-200">
              <div className="flex justify-between items-center">
                <CardTitle className="text-medical-green-dark">
                  G. FACTORES DE RIESGO DEL CARGO ACTUAL
                </CardTitle>
                <Button
                  type="button"
                  onClick={addCurrentRisk}
                  disabled={formData.currentRisks.length >= 7}
                  className="bg-medical-green hover:bg-medical-green-dark text-white"
                  size="sm"
                >
                  + Agregar Cargo
                </Button>
              </div>
              <CardDescription>
                Máximo 7 registros - {formData.currentRisks.length}/7
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              {formData.currentRisks.map((risk, index) => (
                <div
                  key={index}
                  className="space-y-4 p-4 bg-medical-gray-50 rounded-lg border border-medical-gray-200"
                >
                  <div className="flex justify-between items-center">
                    <h4 className="font-medium text-medical-gray-700">
                      Cargo {index + 1}
                    </h4>
                    {formData.currentRisks.length > 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => removeCurrentRisk(index)}
                        className="text-medical-red border-medical-red hover:bg-medical-red hover:text-white"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-medical-gray-700 font-medium">
                        1. CARGO
                      </Label>
                      <Input
                        type="text"
                        value={risk.position}
                        onChange={(e) =>
                          updateCurrentRisk(index, "position", e.target.value)
                        }
                        className="border-medical-gray-300 focus:border-medical-green"
                        placeholder={`Nombre del cargo ${index + 1}`}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-medical-gray-700 font-medium">
                        2. RIESGO
                      </Label>
                      <Textarea
                        value={risk.risks}
                        onChange={(e) =>
                          updateCurrentRisk(index, "risks", e.target.value)
                        }
                        className="border-medical-gray-300 focus:border-medical-green min-h-20"
                        placeholder="Describa los riesgos asociados al cargo"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-medical-gray-700 font-medium">
                      3. MEDIDAS PREVENTIVAS
                    </Label>
                    <Textarea
                      value={risk.preventiveMeasures}
                      onChange={(e) =>
                        updateCurrentRisk(
                          index,
                          "preventiveMeasures",
                          e.target.value,
                        )
                      }
                      className="border-medical-gray-300 focus:border-medical-green min-h-24"
                      placeholder="Describa las medidas preventivas implementadas"
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-medical-gray-200 shadow-medical bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-medical-green-light/20 to-medical-blue-light/20 border-b border-medical-gray-200">
              <CardTitle className="text-medical-green-dark">
                H. HISTORIA GINECOBSTETRICA
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                <div className="space-y-2">
                  <Label className="text-medical-gray-700 font-medium">
                    1. MENARQUÍA
                  </Label>
                  <Input
                    type="text"
                    name="menarche"
                    value={formData.menarche}
                    onChange={handleChange}
                    className="border-medical-gray-300 focus:border-medical-green"
                    placeholder="Edad"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-medical-gray-700 font-medium">
                    2. CICLOS
                  </Label>
                  <Input
                    type="text"
                    name="cycles"
                    value={formData.cycles}
                    onChange={handleChange}
                    className="border-medical-gray-300 focus:border-medical-green"
                    placeholder="Días"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-medical-gray-700 font-medium">
                    3. ÚLTIMA MENSTRUACIÓN
                  </Label>
                  <Input
                    type="date"
                    name="lastMenstruation"
                    value={formData.lastMenstruation}
                    onChange={handleChange}
                    className="border-medical-gray-300 focus:border-medical-green"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-medical-gray-700 font-medium">
                    4. GESTAS
                  </Label>
                  <Input
                    type="number"
                    name="pregnancies"
                    value={formData.pregnancies}
                    onChange={handleChange}
                    className="border-medical-gray-300 focus:border-medical-green"
                    placeholder="Cantidad"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-medical-gray-700 font-medium">
                    5. PARTOS
                  </Label>
                  <Input
                    type="number"
                    name="births"
                    value={formData.births}
                    onChange={handleChange}
                    className="border-medical-gray-300 focus:border-medical-green"
                    placeholder="Cantidad"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-medical-gray-700 font-medium">
                    6. CESÁREAS
                  </Label>
                  <Input
                    type="number"
                    name="cesareans"
                    value={formData.cesareans}
                    onChange={handleChange}
                    className="border-medical-gray-300 focus:border-medical-green"
                    placeholder="Cantidad"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-medical-gray-700 font-medium">
                    7. ABORTOS
                  </Label>
                  <Input
                    type="number"
                    name="abortions"
                    value={formData.abortions}
                    onChange={handleChange}
                    className="border-medical-gray-300 focus:border-medical-green"
                    placeholder="Cantidad"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-medical-gray-700 font-medium">
                    8. HIJOS VIVOS
                  </Label>
                  <Input
                    type="number"
                    name="childrenAlive"
                    value={formData.childrenAlive}
                    onChange={handleChange}
                    className="border-medical-gray-300 focus:border-medical-green"
                    placeholder="Cantidad"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-medical-gray-700 font-medium">
                    9. HIJOS MUERTOS
                  </Label>
                  <Input
                    type="number"
                    name="childrenDeceased"
                    value={formData.childrenDeceased}
                    onChange={handleChange}
                    className="border-medical-gray-300 focus:border-medical-green"
                    placeholder="Cantidad"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-medical-gray-700 font-medium">
                    10. VIDA SEXUAL ACTIVA
                  </Label>
                  <Select
                    name="activeSexLife"
                    value={formData.activeSexLife}
                    onValueChange={(value) =>
                      setFormData({ ...formData, activeSexLife: value })
                    }
                  >
                    <SelectTrigger className="border-medical-gray-300 focus:border-medical-green">
                      <SelectValue placeholder="Seleccione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SI">SI</SelectItem>
                      <SelectItem value="NO">NO</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label className="text-medical-gray-700 font-medium">
                    11. MÉTODO DE PLANIFICACIÓN FAMILIAR
                  </Label>
                  <Input
                    type="text"
                    name="contraceptionMethod"
                    value={formData.contraceptionMethod}
                    onChange={handleChange}
                    className="border-medical-gray-300 focus:border-medical-green"
                    placeholder="Especificar método o dejar vacío"
                  />
                </div>
              </div>

              <div className="mb-6">
                <div className="flex justify-between items-center mb-4">
                  <Label className="text-medical-gray-700 font-medium text-lg">
                    EXÁMENES REALIZADOS
                  </Label>
                  <Button
                    type="button"
                    onClick={addExam}
                    className="bg-medical-green hover:bg-medical-green-dark text-white"
                    size="sm"
                  >
                    + Agregar Examen
                  </Button>
                </div>

                {exams.map((exam, index) => (
                  <div
                    key={exam.id}
                    className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 bg-medical-gray-50 rounded-lg mb-4"
                  >
                    <div className="md:col-span-4">
                      <Label className="text-medical-gray-700 font-medium">
                        Tipo de Examen
                      </Label>
                      <Select
                        value={exam.type}
                        onValueChange={(value) =>
                          updateExam(exam.id, "type", value)
                        }
                      >
                        <SelectTrigger className="border-medical-gray-300">
                          <SelectValue placeholder="Seleccione un examen" />
                        </SelectTrigger>
                        <SelectContent>
                          {examTypes.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="md:col-span-3">
                      <Label className="text-medical-gray-700 font-medium">
                        Fecha (dd/mm/aaaa)
                      </Label>
                      <Input
                        type="date"
                        value={exam.date}
                        onChange={(e) =>
                          updateExam(exam.id, "date", e.target.value)
                        }
                        className="border-medical-gray-300"
                      />
                    </div>

                    <div className="md:col-span-4">
                      <Label className="text-medical-gray-700 font-medium">
                        Resultados
                      </Label>
                      <Textarea
                        value={exam.result}
                        onChange={(e) =>
                          updateExam(exam.id, "result", e.target.value)
                        }
                        className="border-medical-gray-300 min-h-10"
                        placeholder="Ingrese los resultados del examen"
                        rows={2}
                      />
                    </div>

                    <div className="md:col-span-1 flex items-end justify-center">
                      {exams.length > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => removeExam(exam.id)}
                          className="text-medical-red border-medical-red hover:bg-medical-red hover:text-white"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-medical-gray-200 shadow-medical bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-medical-green-light/20 to-medical-blue-light/20 border-b border-medical-gray-200">
              <CardTitle className="text-medical-green-dark">
                I. HISTORIA REPRODUCTIVA MASCULINA
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4 mb-6">
                <Label className="text-medical-gray-700 font-medium">
                  7. CHEQUEO PROSTÁTICO
                </Label>

                <div className="flex space-x-6 mb-4">
                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      id="prostateCheckYes"
                      name="prostateCheck"
                      value="SI"
                      checked={formData.prostateCheck === "SI"}
                      onChange={handleChange}
                      className="text-medical-green focus:ring-medical-green"
                    />
                    <Label
                      htmlFor="prostateCheckYes"
                      className="cursor-pointer"
                    >
                      SI
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      id="prostateCheckNo"
                      name="prostateCheck"
                      value="NO"
                      checked={formData.prostateCheck === "NO"}
                      onChange={handleChange}
                      className="text-medical-green focus:ring-medical-green"
                    />
                    <Label htmlFor="prostateCheckNo" className="cursor-pointer">
                      NO
                    </Label>
                  </div>
                </div>

                {formData.prostateCheck === "SI" && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-medical-gray-50 rounded-lg">
                    <div className="space-y-2">
                      <Label className="text-medical-gray-700 font-medium">
                        FECHA DEL CHEQUEO (dd/mm/aaaa)
                      </Label>
                      <Input
                        type="date"
                        name="prostateCheckDate"
                        value={formData.prostateCheckDate}
                        onChange={handleChange}
                        className="border-medical-gray-300 focus:border-medical-green"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-medical-gray-700 font-medium">
                        RESULTADO
                      </Label>
                      <Input
                        type="text"
                        name="prostateCheckResult"
                        value={formData.prostateCheckResult}
                        onChange={handleChange}
                        className="border-medical-gray-300 focus:border-medical-green"
                        placeholder="Resultado del chequeo"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label className="text-medical-gray-700 font-medium">
                    4. MÉTODO DE PLANIFICACIÓN FAMILIAR
                  </Label>
                  <Input
                    type="text"
                    name="maleContraception"
                    value={formData.maleContraception}
                    onChange={handleChange}
                    className="border-medical-gray-300 focus:border-medical-green"
                    placeholder="Especificar método"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-medical-gray-700 font-medium">
                    5. HIJOS VIVOS
                  </Label>
                  <Input
                    type="number"
                    name="maleChildrenAlive"
                    value={formData.maleChildrenAlive}
                    onChange={handleChange}
                    className="border-medical-gray-300 focus:border-medical-green"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-medical-gray-700 font-medium">
                    6. HIJOS MUERTOS
                  </Label>
                  <Input
                    type="number"
                    name="maleChildrenDeceased"
                    value={formData.maleChildrenDeceased}
                    onChange={handleChange}
                    className="border-medical-gray-300 focus:border-medical-green"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-medical-gray-200 shadow-medical bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-medical-green-light/20 to-medical-blue-light/20 border-b border-medical-gray-200">
              <CardTitle className="text-medical-green-dark">
                J. SIGNOS VITALES Y ANTROPOMETRÍA
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {/* 1. PRESIÓN ARTERIAL */}
                <div>
                  <Label className="text-sm font-medium">
                    1. PRESIÓN ARTERIAL
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Normal: 90-129/60-79 mmHg
                    </span>
                  </Label>
                  <Input
                    placeholder="120/80"
                    value={formData.bloodPressure}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        bloodPressure: e.target.value,
                      })
                    }
                    className={
                      analizarTensionArterial(formData.bloodPressure)?.nivel ===
                        "crítico" ||
                      analizarTensionArterial(formData.bloodPressure)?.nivel ===
                        "alto"
                        ? "border-red-400 focus:border-red-500"
                        : analizarTensionArterial(formData.bloodPressure)
                              ?.nivel === "elevado"
                          ? "border-yellow-400 focus:border-yellow-500"
                          : "border-medical-gray-300 focus:border-medical-green"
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
                    value={formData.temperature}
                    onChange={(e) =>
                      setFormData({ ...formData, temperature: e.target.value })
                    }
                    className={
                      analizarTemperatura(formData.temperature, "axilar")
                        ?.nivel === "alto" ||
                      analizarTemperatura(formData.temperature, "axilar")
                        ?.nivel === "crítico"
                        ? "border-red-400 focus:border-red-500"
                        : analizarTemperatura(formData.temperature, "axilar")
                              ?.nivel === "elevado"
                          ? "border-yellow-400 focus:border-yellow-500"
                          : "border-medical-gray-300 focus:border-medical-green"
                    }
                  />
                </div>

                {/* 3. FC (LPM) */}
                <div>
                  <Label className="text-sm font-medium">
                    3. FC (LPM)
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Adulto: 60-100 lpm
                    </span>
                  </Label>
                  <Input
                    placeholder="75"
                    value={formData.heartRate}
                    onChange={(e) =>
                      setFormData({ ...formData, heartRate: e.target.value })
                    }
                    className={
                      analizarFrecuenciaCardiaca(formData.heartRate, "30")
                        ?.nivel === "alto" ||
                      analizarFrecuenciaCardiaca(formData.heartRate, "30")
                        ?.nivel === "bajo" ||
                      analizarFrecuenciaCardiaca(formData.heartRate, "30")
                        ?.nivel === "crítico"
                        ? "border-red-400 focus:border-red-500"
                        : "border-medical-gray-300 focus:border-medical-green"
                    }
                  />
                </div>

                {/* 4. SAT O₂ (%) */}
                <div>
                  <Label className="text-sm font-medium">
                    4. SAT O₂ (%)
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Normal: ≥ 95%
                    </span>
                  </Label>
                  <Input
                    placeholder="98"
                    value={formData.oxygenSaturation}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        oxygenSaturation: e.target.value,
                      })
                    }
                    className={
                      analizarSaturacionO2(formData.oxygenSaturation)?.nivel ===
                        "crítico" ||
                      analizarSaturacionO2(formData.oxygenSaturation)?.nivel ===
                        "bajo"
                        ? "border-red-400 focus:border-red-500"
                        : "border-medical-gray-300 focus:border-medical-green"
                    }
                  />
                </div>

                {/* 5. FR (RPM) */}
                <div>
                  <Label className="text-sm font-medium">
                    5. FR (RPM)
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Adulto: 12-20 rpm
                    </span>
                  </Label>
                  <Input
                    placeholder="16"
                    value={formData.respiratoryRate}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        respiratoryRate: e.target.value,
                      })
                    }
                    className={
                      analizarFrecuenciaRespiratoria(
                        formData.respiratoryRate,
                        "30",
                      )?.nivel === "alto" ||
                      analizarFrecuenciaRespiratoria(
                        formData.respiratoryRate,
                        "30",
                      )?.nivel === "bajo" ||
                      analizarFrecuenciaRespiratoria(
                        formData.respiratoryRate,
                        "30",
                      )?.nivel === "crítico"
                        ? "border-red-400 focus:border-red-500"
                        : "border-medical-gray-300 focus:border-medical-green"
                    }
                  />
                </div>

                {/* 6. PESO */}
                <div>
                  <Label className="text-sm font-medium">
                    6. PESO (kg)
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Para calcular IMC
                    </span>
                  </Label>
                  <Input
                    placeholder="70"
                    value={formData.weight}
                    onChange={(e) => {
                      const newPeso = e.target.value;
                      const imc = calcularYAnalizarIMC(
                        newPeso,
                        formData.height,
                      );
                      setFormData({
                        ...formData,
                        weight: newPeso,
                        bmi: imc?.valor || formData.bmi,
                      });
                    }}
                    className="border-medical-gray-300 focus:border-medical-green"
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
                    value={formData.height}
                    onChange={(e) => {
                      const newTalla = e.target.value;
                      const imc = calcularYAnalizarIMC(
                        formData.weight,
                        newTalla,
                      );
                      setFormData({
                        ...formData,
                        height: newTalla,
                        bmi: imc?.valor || formData.bmi,
                      });
                    }}
                    className="border-medical-gray-300 focus:border-medical-green"
                  />
                </div>

                {/* 8. IMC */}
                <div>
                  <Label className="text-sm font-medium">
                    8. IMC (kg/m²)
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Normal: 18.5-24.9 kg/m²
                    </span>
                  </Label>
                  <Input
                    placeholder="Automático"
                    value={formData.bmi}
                    readOnly
                    className={
                      calcularYAnalizarIMC(formData.weight, formData.height)
                        ?.nivel === "anormal"
                        ? "bg-gray-100 border-orange-400"
                        : "bg-gray-100 border-medical-gray-300"
                    }
                  />
                </div>

                {/* 9. PERÍMETRO ABDOMINAL */}
                <div>
                  <Label className="text-sm font-medium">
                    9. PERÍMETRO ABDOMINAL (cm)
                    <span className="block text-xs text-gray-500 font-normal mt-0.5">
                      Hombres: &lt;94cm, Mujeres: &lt;80cm
                    </span>
                  </Label>
                  <Input
                    placeholder="85"
                    value={formData.abdominalCircumference}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        abdominalCircumference: e.target.value,
                      })
                    }
                    className={
                      analizarPerimetroAbdominal(
                        formData.abdominalCircumference,
                        formData.gender,
                      )?.nivel === "alto"
                        ? "border-red-400 focus:border-red-500"
                        : analizarPerimetroAbdominal(
                              formData.abdominalCircumference,
                              formData.gender,
                            )?.nivel === "elevado"
                          ? "border-yellow-400 focus:border-yellow-500"
                          : "border-medical-gray-300 focus:border-medical-green"
                    }
                  />
                </div>
              </div>

              {/* HALLAZGOS CLÍNICOS */}
              {(() => {
                const hallazgos = [];

                const paAnalisis = analizarTensionArterial(
                  formData.bloodPressure,
                );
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
                    valor: `PA: ${formData.bloodPressure} mmHg`,
                    critico: paAnalisis.nivel === "crítico",
                  });
                }

                const tempAnalisis = analizarTemperatura(
                  formData.temperature,
                  "axilar",
                );
                if (tempAnalisis && tempAnalisis.nivel !== "normal") {
                  let termino = "";
                  const tempNum = parseFloat(formData.temperature);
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
                      valor: `T°: ${formData.temperature} °C`,
                      critico: tempAnalisis.nivel === "crítico",
                    });
                }

                const fcAnalisis = analizarFrecuenciaCardiaca(
                  formData.heartRate,
                  "30",
                );
                if (fcAnalisis && fcAnalisis.nivel !== "normal") {
                  let termino = "";
                  const fcNum = parseInt(formData.heartRate);
                  if (fcAnalisis.nivel === "crítico" && fcNum > 100)
                    termino = "Taquicardia severa";
                  else if (fcAnalisis.nivel === "alto") termino = "Taquicardia";
                  else if (fcAnalisis.nivel === "crítico" && fcNum < 60)
                    termino = "Bradicardia severa";
                  else if (fcAnalisis.nivel === "bajo") termino = "Bradicardia";
                  else termino = "FC alterada";
                  hallazgos.push({
                    termino,
                    valor: `FC: ${formData.heartRate} lpm`,
                    critico: fcAnalisis.nivel === "crítico",
                  });
                }

                const frAnalisis = analizarFrecuenciaRespiratoria(
                  formData.respiratoryRate,
                  "30",
                );
                if (frAnalisis && frAnalisis.nivel !== "normal") {
                  let termino = "";
                  const frNum = parseInt(formData.respiratoryRate);
                  if (frAnalisis.nivel === "crítico" && frNum > 20)
                    termino = "Taquipnea severa";
                  else if (frAnalisis.nivel === "alto") termino = "Taquipnea";
                  else if (frAnalisis.nivel === "crítico" && frNum < 12)
                    termino = "Bradipnea severa";
                  else if (frAnalisis.nivel === "bajo") termino = "Bradipnea";
                  if (termino)
                    hallazgos.push({
                      termino,
                      valor: `FR: ${formData.respiratoryRate} rpm`,
                      critico: frAnalisis.nivel === "crítico",
                    });
                }

                const satAnalisis = analizarSaturacionO2(
                  formData.oxygenSaturation,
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
                      valor: `SpO₂: ${formData.oxygenSaturation}%`,
                      critico: satAnalisis.nivel === "crítico",
                    });
                }

                const imcAnalisis = calcularYAnalizarIMC(
                  formData.weight,
                  formData.height,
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

                const perimetroAnalisis = analizarPerimetroAbdominal(
                  formData.abdominalCircumference,
                  formData.gender,
                );
                if (perimetroAnalisis && perimetroAnalisis.nivel !== "normal") {
                  let termino = "";
                  const sexoTexto =
                    formData.gender === "M"
                      ? "hombres"
                      : formData.gender === "F"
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
                  if (termino)
                    hallazgos.push({
                      termino,
                      valor: `Perímetro: ${formData.abdominalCircumference} cm`,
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
            </CardContent>
          </Card>

          <Card className="border-medical-gray-200 shadow-medical bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-medical-green-light/20 to-medical-blue-light/20 border-b border-medical-gray-200">
              <CardTitle className="text-medical-green-dark">
                K. REVISIÓN DE ÓRGANOS Y SISTEMAS (DESCRIBIR HALLAZGOS)
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  1. ÓRGANOS DE LOS SENTIDOS
                </Label>
                <Textarea
                  name="sensoryOrgans"
                  value={formData.sensoryOrgans}
                  onChange={handleChange}
                  className="border-medical-gray-300 focus:border-medical-green min-h-20"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  2. RESPIRATORIO
                </Label>
                <Textarea
                  name="respiratorySystem"
                  value={formData.respiratorySystem}
                  onChange={handleChange}
                  className="border-medical-gray-300 focus:border-medical-green min-h-20"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  3. CARDIOVASCULAR
                </Label>
                <Textarea
                  name="cardiovascularSystem"
                  value={formData.cardiovascularSystem}
                  onChange={handleChange}
                  className="border-medical-gray-300 focus:border-medical-green min-h-20"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  4. GENITO-URINARIO
                </Label>
                <Textarea
                  name="genitourinarySystem"
                  value={formData.genitourinarySystem}
                  onChange={handleChange}
                  className="border-medical-gray-300 focus:border-medical-green min-h-20"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  5. MUSCULOESQUELÉTICOS
                </Label>
                <Textarea
                  name="musculoskeletalSystem"
                  value={formData.musculoskeletalSystem}
                  onChange={handleChange}
                  className="border-medical-gray-300 focus:border-medical-green min-h-20"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  6. ENDOCRINO
                </Label>
                <Textarea
                  name="endocrineSystem"
                  value={formData.endocrineSystem}
                  onChange={handleChange}
                  className="border-medical-gray-300 focus:border-medical-green min-h-20"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  7. HEMOLINFÁTICO
                </Label>
                <Textarea
                  name="hemolymphaticSystem"
                  value={formData.hemolymphaticSystem}
                  onChange={handleChange}
                  className="border-medical-gray-300 focus:border-medical-green min-h-20"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  8. NERVIOSO
                </Label>
                <Textarea
                  name="nervousSystem"
                  value={formData.nervousSystem}
                  onChange={handleChange}
                  className="border-medical-gray-300 focus:border-medical-green min-h-20"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-medical-gray-200 shadow-medical bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-medical-green-light/20 to-medical-blue-light/20 border-b border-medical-gray-200">
              <CardTitle className="text-medical-green-dark">
                L. EXAMEN FÍSICO REGIONAL
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="my-4 text-xs text-medical-gray-500">
                <p>CP = CON EVIDENCIA DE PATOLOGÍA</p>
                <p>SP = SIN EVIDENCIA DE PATOLOGÍA</p>
              </div>
              <div className="space-y-6">
                <div className="space-y-3">
                  <h4 className="font-medium text-medical-gray-700">PIEL</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Cicatrices</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="scars"
                            value="CP"
                            checked={formData.scars === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, scars: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="scars"
                            value="SP"
                            checked={formData.scars === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, scars: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Tatuajes</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="tattoos"
                            value="CP"
                            checked={formData.tattoos === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, tattoos: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="tattoos"
                            value="SP"
                            checked={formData.tattoos === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, tattoos: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Piel y Faneras</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="skinAppendages"
                            value="CP"
                            checked={formData.skinAppendages === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, skinAppendages: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="skinAppendages"
                            value="SP"
                            checked={formData.skinAppendages === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, skinAppendages: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium text-medical-gray-700">OÍDO</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>C. auditivo externo</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="externalAuditoryCanal"
                            value="CP"
                            checked={formData.externalAuditoryCanal === "CP"}
                            onChange={() =>
                              setFormData({
                                ...formData,
                                externalAuditoryCanal: "CP",
                              })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="externalAuditoryCanal"
                            value="SP"
                            checked={formData.externalAuditoryCanal === "SP"}
                            onChange={() =>
                              setFormData({
                                ...formData,
                                externalAuditoryCanal: "SP",
                              })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Pabellón</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="auricle"
                            value="CP"
                            checked={formData.auricle === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, auricle: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="auricle"
                            value="SP"
                            checked={formData.auricle === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, auricle: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Tímpanos</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="tympanum"
                            value="CP"
                            checked={formData.tympanum === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, tympanum: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="tympanum"
                            value="SP"
                            checked={formData.tympanum === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, tympanum: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium text-medical-gray-700">NARIZ</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Tabique</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="septum"
                            value="CP"
                            checked={formData.septum === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, septum: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="septum"
                            value="SP"
                            checked={formData.septum === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, septum: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Cornetes</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="turbinates"
                            value="CP"
                            checked={formData.turbinates === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, turbinates: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="turbinates"
                            value="SP"
                            checked={formData.turbinates === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, turbinates: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Mucosas</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="mucousMembranes"
                            value="CP"
                            checked={formData.mucousMembranes === "CP"}
                            onChange={() =>
                              setFormData({
                                ...formData,
                                mucousMembranes: "CP",
                              })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="mucousMembranes"
                            value="SP"
                            checked={formData.mucousMembranes === "SP"}
                            onChange={() =>
                              setFormData({
                                ...formData,
                                mucousMembranes: "SP",
                              })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Senos paranasales</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="paranasalSinuses"
                            value="CP"
                            checked={formData.paranasalSinuses === "CP"}
                            onChange={() =>
                              setFormData({
                                ...formData,
                                paranasalSinuses: "CP",
                              })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="paranasalSinuses"
                            value="SP"
                            checked={formData.paranasalSinuses === "SP"}
                            onChange={() =>
                              setFormData({
                                ...formData,
                                paranasalSinuses: "SP",
                              })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium text-medical-gray-700">OJOS</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Párpados</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="eyelids"
                            value="CP"
                            checked={formData.eyelids === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, eyelids: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="eyelids"
                            value="SP"
                            checked={formData.eyelids === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, eyelids: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Conjuntivas</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="conjunctiva"
                            value="CP"
                            checked={formData.conjunctiva === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, conjunctiva: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="conjunctiva"
                            value="SP"
                            checked={formData.conjunctiva === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, conjunctiva: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Pupilas</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="pupils"
                            value="CP"
                            checked={formData.pupils === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, pupils: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="pupils"
                            value="SP"
                            checked={formData.pupils === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, pupils: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Córnea</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="cornea"
                            value="CP"
                            checked={formData.cornea === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, cornea: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="cornea"
                            value="SP"
                            checked={formData.cornea === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, cornea: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Movilidad</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="mobility"
                            value="CP"
                            checked={formData.mobility === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, mobility: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="mobility"
                            value="SP"
                            checked={formData.mobility === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, mobility: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium text-medical-gray-700">
                    ORO FARINGE
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Labios</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="lips"
                            value="CP"
                            checked={formData.lips === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, lips: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="lips"
                            value="SP"
                            checked={formData.lips === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, lips: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Lengua</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="tongue"
                            value="CP"
                            checked={formData.tongue === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, tongue: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="tongue"
                            value="SP"
                            checked={formData.tongue === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, tongue: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Faringe</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="pharynx"
                            value="CP"
                            checked={formData.pharynx === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, pharynx: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="pharynx"
                            value="SP"
                            checked={formData.pharynx === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, pharynx: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Amígdalas</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="tonsils"
                            value="CP"
                            checked={formData.tonsils === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, tonsils: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="tonsils"
                            value="SP"
                            checked={formData.tonsils === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, tonsils: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Dentadura</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="dentition"
                            value="CP"
                            checked={formData.dentition === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, dentition: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="dentition"
                            value="SP"
                            checked={formData.dentition === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, dentition: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium text-medical-gray-700">CUELLO</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Tiroides/Masas</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="thyroid"
                            value="CP"
                            checked={formData.thyroid === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, thyroid: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="thyroid"
                            value="SP"
                            checked={formData.thyroid === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, thyroid: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Movilidad</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="neckMobility"
                            value="CP"
                            checked={formData.neckMobility === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, neckMobility: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="neckMobility"
                            value="SP"
                            checked={formData.neckMobility === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, neckMobility: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Mamas</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="breasts"
                            value="CP"
                            checked={formData.breasts === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, breasts: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="breasts"
                            value="SP"
                            checked={formData.breasts === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, breasts: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Corazón</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="heart"
                            value="CP"
                            checked={formData.heart === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, heart: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="heart"
                            value="SP"
                            checked={formData.heart === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, heart: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium text-medical-gray-700">TORSO</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Pulmones</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="lungs"
                            value="CP"
                            checked={formData.lungs === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, lungs: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="lungs"
                            value="SP"
                            checked={formData.lungs === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, lungs: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Parrilla costal</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="ribCage"
                            value="CP"
                            checked={formData.ribCage === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, ribCage: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="ribCage"
                            value="SP"
                            checked={formData.ribCage === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, ribCage: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium text-medical-gray-700">ABDOMEN</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Vísceras</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="viscera"
                            value="CP"
                            checked={formData.viscera === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, viscera: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="viscera"
                            value="SP"
                            checked={formData.viscera === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, viscera: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Pared abdominal</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="abdominalWall"
                            value="CP"
                            checked={formData.abdominalWall === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, abdominalWall: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="abdominalWall"
                            value="SP"
                            checked={formData.abdominalWall === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, abdominalWall: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Flexibilidad</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="flexibility"
                            value="CP"
                            checked={formData.flexibility === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, flexibility: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="flexibility"
                            value="SP"
                            checked={formData.flexibility === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, flexibility: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium text-medical-gray-700">PELVIS</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Pelvis</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="pelvis"
                            value="CP"
                            checked={formData.pelvis === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, pelvis: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="pelvis"
                            value="SP"
                            checked={formData.pelvis === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, pelvis: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Genitales</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="genitals"
                            value="CP"
                            checked={formData.genitals === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, genitals: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="genitals"
                            value="SP"
                            checked={formData.genitals === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, genitals: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium text-medical-gray-700">
                    EXTREMIDADES
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Vascular</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="vascular"
                            value="CP"
                            checked={formData.vascular === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, vascular: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="vascular"
                            value="SP"
                            checked={formData.vascular === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, vascular: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Miembros superiores</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="upperLimbs"
                            value="CP"
                            checked={formData.upperLimbs === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, upperLimbs: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="upperLimbs"
                            value="SP"
                            checked={formData.upperLimbs === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, upperLimbs: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Miembros inferiores</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="lowerLimbs"
                            value="CP"
                            checked={formData.lowerLimbs === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, lowerLimbs: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="lowerLimbs"
                            value="SP"
                            checked={formData.lowerLimbs === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, lowerLimbs: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium text-medical-gray-700">COLUMNA</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Desviación</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="deviation"
                            value="CP"
                            checked={formData.deviation === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, deviation: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="deviation"
                            value="SP"
                            checked={formData.deviation === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, deviation: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Dolor</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="pain"
                            value="CP"
                            checked={formData.pain === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, pain: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="pain"
                            value="SP"
                            checked={formData.pain === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, pain: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium text-medical-gray-700">
                    NEUROLÓGICO
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Fuerza</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="strength"
                            value="CP"
                            checked={formData.strength === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, strength: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="strength"
                            value="SP"
                            checked={formData.strength === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, strength: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Sensibilidad</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="sensitivity"
                            value="CP"
                            checked={formData.sensitivity === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, sensitivity: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="sensitivity"
                            value="SP"
                            checked={formData.sensitivity === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, sensitivity: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Marcha</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="gait"
                            value="CP"
                            checked={formData.gait === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, gait: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="gait"
                            value="SP"
                            checked={formData.gait === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, gait: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-medical-gray-50 rounded-lg">
                      <span>Reflejos</span>
                      <div className="flex space-x-4">
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="reflexes"
                            value="CP"
                            checked={formData.reflexes === "CP"}
                            onChange={() =>
                              setFormData({ ...formData, reflexes: "CP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>CP</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="radio"
                            name="reflexes"
                            value="SP"
                            checked={formData.reflexes === "SP"}
                            onChange={() =>
                              setFormData({ ...formData, reflexes: "SP" })
                            }
                            className="text-medical-green focus:ring-medical-green"
                          />
                          <span>SP</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  DESCRIPCIÓN DE HALLAZGOS PATOLÓGICOS:
                </Label>
                <Textarea
                  name="pathologicalFindings"
                  value={formData.pathologicalFindings}
                  onChange={handleChange}
                  className="border-medical-gray-300 focus:border-medical-green min-h-32"
                  placeholder="Describa los hallazgos patológicos encontrados en el examen físico"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-medical-gray-200 shadow-medical bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-medical-green-light/20 to-medical-blue-light/20 border-b border-medical-gray-200">
              <CardTitle className="text-medical-green-dark">
                M. RESULTADOS DE EXÁMENES GENERALES Y ESPECÍFICOS
              </CardTitle>
              <CardDescription>
                DE ACUERDO AL RIESGO Y CARGO (IMAGEN, LABORATORIO Y OTROS)
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="space-y-2">
                  <Label className="text-medical-gray-700 font-medium">
                    1. EXAMEN
                  </Label>
                  <Input
                    type="text"
                    name="examType"
                    value={formData.examType}
                    onChange={handleChange}
                    className="border-medical-gray-300 focus:border-medical-green"
                    placeholder="Tipo de examen"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-medical-gray-700 font-medium">
                    2. FECHA (dd/mm/aaaa)
                  </Label>
                  <Input
                    type="date"
                    name="examDate"
                    value={formData.examDate}
                    onChange={handleChange}
                    className="border-medical-gray-300 focus:border-medical-green"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-medical-gray-700 font-medium">
                    3. RESULTADO
                  </Label>
                  <Input
                    type="text"
                    name="examResult"
                    value={formData.examResult}
                    onChange={handleChange}
                    className="border-medical-gray-300 focus:border-medical-green"
                    placeholder="Resultado del examen"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-medical-gray-700 font-medium">
                  OBSERVACIONES:
                </Label>
                <Textarea
                  name="examObservations"
                  value={formData.examObservations}
                  onChange={handleChange}
                  className="border-medical-gray-300 focus:border-medical-green min-h-24"
                  placeholder="Observaciones sobre los resultados de exámenes"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-medical-gray-200 shadow-medical bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-medical-green-light/20 to-medical-blue-light/20 border-b border-medical-gray-200">
              <CardTitle className="text-medical-green-dark">
                N. DIAGNÓSTICO
              </CardTitle>
              <CardDescription>
                CONDICIÓN DEL DIAGNÓSTICO: PRESUNTIVO / DEFINITIVO INICIAL /
                DEFINITIVO CONFORMADO POR LABORATORIO / DEFINITIVO CONTROL
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-medical-gray-700">
                  <thead className="text-xs text-medical-gray-700 uppercase bg-medical-gray-100">
                    <tr>
                      <th className="px-4 py-3">
                        1. DESCRIPCIÓN DEL DIAGNÓSTICO
                      </th>
                      <th className="px-4 py-3">2. TIPO DE CÓDIGO</th>
                      <th className="px-4 py-3">3. REGISTRO DEL CÓDIGO</th>
                      <th className="px-4 py-3">
                        4. CONDICIÓN DEL DIAGNÓSTICO
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* DIAGNÓSTICO 1 */}
                    <MSP004DiagnosisRow
                      descripcion={formData.diagnosis1}
                      tipoCodigo={formData.diagnosis1Type}
                      codigo={formData.diagnosis1Code}
                      condicion={formData.diagnosis1Condition}
                      onDescripcionChange={(value) =>
                        setFormData((prev) => ({ ...prev, diagnosis1: value }))
                      }
                      onTipoCodigoChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          diagnosis1Type: value,
                        }))
                      }
                      onCodigoChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          diagnosis1Code: value,
                        }))
                      }
                      onCondicionChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          diagnosis1Condition: value,
                        }))
                      }
                      placeholder="Diagnóstico 1"
                      bgColor="bg-white"
                    />

                    {/* DIAGNÓSTICO 2 */}
                    <MSP004DiagnosisRow
                      descripcion={formData.diagnosis2}
                      tipoCodigo={formData.diagnosis2Type}
                      codigo={formData.diagnosis2Code}
                      condicion={formData.diagnosis2Condition}
                      onDescripcionChange={(value) =>
                        setFormData((prev) => ({ ...prev, diagnosis2: value }))
                      }
                      onTipoCodigoChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          diagnosis2Type: value,
                        }))
                      }
                      onCodigoChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          diagnosis2Code: value,
                        }))
                      }
                      onCondicionChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          diagnosis2Condition: value,
                        }))
                      }
                      placeholder="Diagnóstico 2"
                      bgColor="bg-gray-50"
                    />

                    {/* DIAGNÓSTICO 2 */}
                    <MSP004DiagnosisRow
                      descripcion={formData.diagnosis3}
                      tipoCodigo={formData.diagnosis3Type}
                      codigo={formData.diagnosis3Code}
                      condicion={formData.diagnosis3Condition}
                      onDescripcionChange={(value) =>
                        setFormData((prev) => ({ ...prev, diagnosis3: value }))
                      }
                      onTipoCodigoChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          diagnosis3Type: value,
                        }))
                      }
                      onCodigoChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          diagnosis3Code: value,
                        }))
                      }
                      onCondicionChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          diagnosis3Condition: value,
                        }))
                      }
                      placeholder="Diagnóstico 3"
                      bgColor="bg-white"
                    />

                    {/* DIAGNÓSTICO 4 */}
                    <MSP004DiagnosisRow
                      descripcion={formData.diagnosis4}
                      tipoCodigo={formData.diagnosis4Type}
                      codigo={formData.diagnosis4Code}
                      condicion={formData.diagnosis4Condition}
                      onDescripcionChange={(value) =>
                        setFormData((prev) => ({ ...prev, diagnosis4: value }))
                      }
                      onTipoCodigoChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          diagnosis4Type: value,
                        }))
                      }
                      onCodigoChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          diagnosis4Code: value,
                        }))
                      }
                      onCondicionChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          diagnosis4Condition: value,
                        }))
                      }
                      placeholder="Diagnóstico 4"
                      bgColor="bg-gray-50"
                    />

                    {/* DIAGNÓSTICO 5 */}
                    <MSP004DiagnosisRow
                      descripcion={formData.diagnosis5}
                      tipoCodigo={formData.diagnosis5Type}
                      codigo={formData.diagnosis5Code}
                      condicion={formData.diagnosis5Condition}
                      onDescripcionChange={(value) =>
                        setFormData((prev) => ({ ...prev, diagnosis5: value }))
                      }
                      onTipoCodigoChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          diagnosis5Type: value,
                        }))
                      }
                      onCodigoChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          diagnosis5Code: value,
                        }))
                      }
                      onCondicionChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          diagnosis5Condition: value,
                        }))
                      }
                      placeholder="Diagnóstico 5"
                      bgColor="bg-white"
                    />
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card className="border-medical-gray-200 shadow-medical bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-medical-green-light/20 to-medical-blue-light/20 border-b border-medical-gray-200">
              <CardTitle className="text-medical-green-dark">
                O. APTITUD PARA EL TRABAJO
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    id="apto-cargo"
                    name="aptitude"
                    value="APTO"
                    checked={formData.aptitude === "APTO"}
                    onChange={handleChange}
                    className="text-medical-green focus:ring-medical-green"
                  />
                  <Label
                    htmlFor="apto-cargo"
                    className="text-medical-gray-700 font-medium cursor-pointer"
                  >
                    1. APTO PARA EL CARGO
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    id="apto-observacion"
                    name="aptitude"
                    value="OBSERVACION"
                    checked={formData.aptitude === "OBSERVACION"}
                    onChange={handleChange}
                    className="text-medical-green focus:ring-medical-green"
                  />
                  <Label
                    htmlFor="apto-observacion"
                    className="text-medical-gray-700 font-medium cursor-pointer"
                  >
                    2. APTO EN OBSERVACIÓN PARA EL CARGO
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    id="apto-limitaciones"
                    name="aptitude"
                    value="LIMITACIONES"
                    checked={formData.aptitude === "LIMITACIONES"}
                    onChange={handleChange}
                    className="text-medical-green focus:ring-medical-green"
                  />
                  <Label
                    htmlFor="apto-limitaciones"
                    className="text-medical-gray-700 font-medium cursor-pointer"
                  >
                    3. APTO CON LIMITACIONES PARA EL CARGO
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
                    className="text-medical-green focus:ring-medical-green"
                  />
                  <Label
                    htmlFor="no-apto"
                    className="text-medical-gray-700 font-medium cursor-pointer"
                  >
                    4. NO APTO PARA EL CARGO
                  </Label>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-medical-gray-700 font-medium">
                    Tipo de observación si la hubiere
                  </Label>
                  <Textarea
                    name="observationType"
                    value={formData.observationType}
                    onChange={handleChange}
                    className="border-medical-gray-300 focus:border-medical-green min-h-20"
                    placeholder="Describa el tipo de observación si aplica"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-medical-gray-700 font-medium">
                    Tipo de limitación si la hubiere
                  </Label>
                  <Textarea
                    name="limitationType"
                    value={formData.limitationType}
                    onChange={handleChange}
                    className="border-medical-gray-300 focus:border-medical-green min-h-20"
                    placeholder="Describa el tipo de limitación si aplica"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-medical-gray-200 shadow-medical bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-medical-green-light/20 to-medical-blue-light/20 border-b border-medical-gray-200">
              <CardTitle className="text-medical-green-dark">
                P. RECOMENDACIONES Y/O TRATAMIENTO
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <Textarea
                name="recommendations"
                value={formData.recommendations}
                onChange={handleChange}
                className="border-medical-gray-300 focus:border-medical-green min-h-32"
                placeholder="Describa las recomendaciones y/o tratamiento indicado"
              />

              <div className="mt-6 p-4 bg-medical-blue-light/10 border border-medical-blue/20 rounded-lg">
                <p className="text-sm text-medical-gray-700 italic">
                  "CERTIFICO QUE LO ANTERIORMENTE EXPRESADO EN RELACIÓN A MI
                  ESTADO DE SALUD ES VERDAD. SE ME HA INFORMADO LAS MEDIDAS
                  PREVENTIVAS A TOMAR PARA DISMINUÍR O MITIGAR LOS RIESGOS
                  RELACIONADOS CON MI ACTIVIDAD LABORAL"
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-medical-gray-200 shadow-medical bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-medical-green-light/20 to-medical-blue-light/20 border-b border-medical-gray-200">
              <CardTitle className="text-medical-green-dark">
                Q. DATOS DEL PROFESIONAL
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="space-y-2">
                  <Label className="text-medical-gray-700 font-medium">
                    1. FECHA DE ATENCIÓN
                  </Label>
                  <Input
                    type="date"
                    name="attentionDate"
                    value={formData.attentionDate}
                    onChange={handleChange}
                    className="border-medical-gray-300 focus:border-medical-green"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-medical-gray-700 font-medium">
                    2. HORA
                  </Label>
                  <Input
                    type="time"
                    name="attentionTime"
                    value={formData.attentionTime}
                    onChange={handleChange}
                    className="border-medical-gray-300 focus:border-medical-green"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-medical-gray-700 font-medium">
                    3. NOMBRES Y APELLIDOS
                  </Label>
                  <Input
                    type="text"
                    name="professionalName"
                    value={formData.professionalName}
                    onChange={handleChange}
                    className="border-medical-gray-300 focus:border-medical-green"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-medical-gray-700 font-medium">
                    4. CÓDIGO
                  </Label>
                  <Input
                    type="text"
                    name="professionalCode"
                    value={formData.professionalCode}
                    onChange={handleChange}
                    className="border-medical-gray-300 focus:border-medical-green"
                    required
                  />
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
