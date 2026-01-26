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

const CELL = {
  formularioN: "C1",

  nombre: "F4",
  cedula: "O4",
  diagnostico: "D6",
  razon: "E8",
  dias: "O8",

  observaciones: "D12",
} as const;

interface MedicalRetiroFormData {
  formularioN: string;

  nombre: string;
  cedula: string;
  diagnostico: string;
  razon: string;
  dias: string;

  observaciones: string;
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
  const resp = await fetch("/sss.xlsx");
  if (!resp.ok) throw new Error("No se pudo cargar /sss.xlsx");
  const ab = await resp.arrayBuffer();

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(ab);
  const ws = wb.getWorksheet(1);

  const set = (addr: string | undefined, val: any) => {
    if (!addr) return;
    ws.getCell(addr).value = val ?? "";
  };

  set(CELL.formularioN, formData.formularioN);

  set(CELL.nombre, formData.nombre);
  set(CELL.cedula, formData.cedula);
  set(CELL.diagnostico, formData.diagnostico);
  set(CELL.razon, formData.razon);
  set(CELL.dias, formData.dias);

  set(CELL.observaciones, formData.observaciones);

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `MSP-CERTIFICADO_${formData.nombre || "formulario"}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function MedicalRetiroForm() {
  const searchParams = useSearchParams();
  const params = useParams<{ codigo?: string; cedula?: string }>();
  const { loadPatientByCedula } = usePatients();
  const { user } = useAuth?.() ?? { user: null };

  const [cedula] = useState<string>(() => {
    return searchParams?.get("cedula") || (params as any)?.cedula || "";
  });

  const [ids, setIds] = useState<{ patientId?: string; doctorId?: string }>({});
  const [resolviendoIds, setResolviendoIds] = useState(true);
  const fetchedRef = useRef(false);
  const [isSavingData, setIsSavingData] = useState(false);

  const [formData, setFormData] = useState<MedicalRetiroFormData>({
    formularioN: "XXX",
    nombre: "",
    cedula: "",
    diagnostico: "",
    razon: "",
    dias: "",
    observaciones: "",
  });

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
              nombre: `${patientData.nombres ?? ""} ${patientData.apellidos ?? ""}`,
              cedula: `${patientData.cedula ?? ""}`,
            }));

            setResolviendoIds(false);
            return;
          } catch (error) {
            console.error("Error al parsear datos de sessionStorage:", error);
          }
        }

        // SOLO SI NO HAY DATOS EN SESSIONSTORAGE, LLAMAR A LA API
        let patientId: string | undefined;
        if (cedula) {
          const paciente = await loadPatientByCedula(cedula);
          patientId =
            paciente?.id ?? paciente?.data?.id ?? paciente?.patient?.id;

          if (paciente) {
            setFormData((prev) => ({
              ...prev,
              nombre: `${paciente.nombres ?? ""} ${paciente.apellidos ?? ""}`,
              cedula: `${paciente.cedula ?? ""}`,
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

  const { isLoading, registerCompleteForm } = useCompleteForms();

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
      msp_form_id: "e860a1e1-7edf-11f0-ba51-ca28c7cd5b59",
      patient_id: ids.patientId,
      doctor_id: ids.doctorId,
      data: JSON.stringify(formData),
      file_url: "",
    };

    const { ok, message, error } = await registerCompleteForm(payload);

    setIsSavingData(false);

    if (ok) {
      toast.success("Formulario guardado correctamente");
      handleCancel();
    } else {
      toast.error(error || "Error al registrar la receta");
    }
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
        medical_record_id: "1",
        msp_form_id: "e860a1e1-7edf-11f0-ba51-ca28c7cd5b59",
        patient_id: ids.patientId,
        doctor_id: ids.doctorId,
        data: JSON.stringify(formData),
        file_url: "",
      };

      const { ok, message, error } = await registerCompleteForm(payload);

      setIsSavingData(false);

      if (!ok) {
        toast.error(error || "Error al registrar el certificado");
        return;
      }
      toast.success(message || "Certificado guardado");

      await exportToExcel(formData);
      toast.success("Excel descargado");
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
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-green-700 to-green-500 rounded-full flex items-center justify-center shadow-md">
                <FileText className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-green-700 to-green-500 bg-clip-text text-transparent">
                  Certificado de salud en el trabajo
                </h1>
                <p className="text-sm text-gray-600 font-medium">
                  EMPRESA PÚBLICA - EMPRESA MUNICIPAL MERCADO MAYORISTA AMBATO
                  (EP-EMA)
                </p>
                <p className="text-xs text-gray-500">
                  SNS - MSP / Form. HCU 081 / 2019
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
                A. CERTIFICADO MÉDICO
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="text-gray-700 font-medium break-normal text-justify">
                <p>
                  CERTIFICO QUE
                  <Input
                    value={formData.nombre}
                    onChange={handleChange("nombre")}
                    className="!w-1/3 border-gray-300 focus:border-green-500 ml-2 mr-2 mt-2 mb-2 inline-block"
                  />
                  CON C.I.
                  <Input
                    value={formData.cedula}
                    onChange={handleChange("cedula")}
                    className="!w-1/3 border-gray-300 focus:border-green-500 ml-2 mr-2 mt-2 mb-2 inline-block"
                  />
                  ACUDIÓ A CONSULTA EN EL DEPARTAMENTO MÉDICO DE LA EP-EMA EN
                  DONDE SE DIAGNOSTICA:
                  <Input
                    value={formData.diagnostico}
                    onChange={handleChange("diagnostico")}
                    className="border-gray-300 focus:border-green-500 mt-2 mb-2"
                  />
                  POR LO QUE SE REQUIERE REPOSO POR
                  <Input
                    value={formData.razon}
                    onChange={handleChange("razon")}
                    className="!w-1/2 border-gray-300 focus:border-green-500 ml-2 mr-2 mt-2 mb-2 inline-block"
                  />
                  CORRESPONDIENTE A LOS DIAS
                  <Input
                    value={formData.dias}
                    onChange={handleChange("dias")}
                    className="!w-1/4 border-gray-300 focus:border-green-500 ml-2 mr-2 mt-2 mb-2 inline-block"
                  />
                  DEL PRESENTE MES.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200">
              <CardTitle className="text-green-800">B. OBSERVACIONES</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <Textarea
                value={formData.observaciones}
                onChange={handleChange("observaciones")}
                className="border-gray-300 focus:border-green-500 min-h-28"
              />
              <p className="text-sm text-gray-600 italic mt-4">
                ES TODO LO QUE PUEDO TESTIFICAR EN HONOR A LA VERDAD, PUDIENDO
                EL INTERESADO HACER USO DEL PRESENTE PARA INES PERTINENTES.
              </p>
            </CardContent>
          </Card>

          <Card className="border-gray-200 shadow-md bg-white/95 backdrop-blur-sm">
            <CardHeader className="bg-gradient-to-r from-green-100 to-blue-100 border-b border-gray-200">
              <CardTitle className="text-green-800">C. FIRMA MÉDICO</CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="border-2 border-dashed border-gray-300 h-28 rounded-md flex items-center justify-center text-gray-400">
                Espacio para firma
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
