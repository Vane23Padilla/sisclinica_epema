"use client";

import type React from "react";

import { DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Users,
  FileText,
  BarChart3,
  User,
  Search,
  Eye,
  Download,
  Stethoscope,
  LogOut,
  Plus,
  Shield,
  UserPlus,
  Edit,
  Heart,
  TrendingUp,
  Bell,
  ClipboardList,
  UserCheck,
  Activity,
  FileChartColumn,
  ListTodo,
  ChartColumnBig,
  ChartPie,
  Trash2, // 👈 AGREGAR
  AlertTriangle, // 👈 AGREGAR
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/src/presentation/hooks/useAuth";
import { useMspForms } from "@/src/presentation/hooks/useMspForms";
import { usePatients } from "@/src/presentation/hooks/usePatients";
import { useFormHistory } from "@/src/presentation/hooks/useFormHistory";
import { useRouter } from "next/navigation";
import { useMedicalStatistics } from "@/src/presentation/hooks/useMedicalStatistics";
import { toast } from "sonner";
import { Patient } from "@/src/domain/entities/Patient";
import { Toaster } from "@/components/ui/sonner";
import { ModalRegister } from "@/components/medicina/ModalRegister";
import { Loader2 } from "lucide-react";
import ModalAlerts from "@/components/medicina/ModalAlerts";
import { cedulaSchema } from "@/src/utils/validator/shared";
import { ZodError } from "zod";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";

const MedicinaGeneralDashboard = () => {
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [selectedConsultation, setSelectedConsultation] = useState<any>(null);
  const [showConsultationForm, setShowConsultationForm] = useState(false);
  const [showNewPatient, setShowNewPatient] = useState(false);
  const [patientForms, setPatientForms] = useState<any>([]);
  const [activeTab, setActiveTab] = useState("patients");
  const [searchTerm, setSearchTerm] = useState("");
  const { user, logout, isAuthenticated, isReady } = useAuth();
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isLoadingAlerts, setIsLoadingAlerts] = useState(false);
  const [isEditingForm, setIsEditingForm] = useState(false);
  const [editingFormId, setEditingFormId] = useState<string | null>(null);
  const [deleteFormConfirmOpen, setDeleteFormConfirmOpen] = useState(false); // 👈 AGREGAR
  const [formToDelete, setFormToDelete] = useState<any>(null); // 👈 AGREGAR

  const COLORS = ["#007bff", "#00c2c7", "#ffc107", "#ff6b6b", "#6f42c1"];

  const router = useRouter();
  const {
    statistics,
    loading,
    loadStatistics,
    getRealTimeUpdates,
    loadStatisticsByType,
    statisticsByType,
  } = useMedicalStatistics();

  const [selectedTipo, setSelectedTipo] = useState("general");

  const handleSelectChange = (value) => {
    setSelectedTipo(value);
  };

  useEffect(() => {
    if (!isReady) return;
    if (!isAuthenticated) {
      router.push("/");
    }
  }, [isAuthenticated, isReady, router]);

  const doctorProfile = user
    ? {
        nombres: `${user.nombres} ${user.apellidos}`,
        cedula: user.cedula,
        especialidad: user.especialidad,
        email: user.email,
      }
    : {
        nombres: "",
        cedula: "",
        especialidad: "",
        email: "",
      };

  const {
    patients,
    isLoading: isLoadingPatients,
    loadPatients,
    searchPatients,
    loadPatientByCedulaWithFormStats,
    createPatient,
    updatePatient,
  } = usePatients();

  const { mspForms, isLoading: isLoadingMspForms, getMspForms } = useMspForms();

  useEffect(() => {
    loadPatients();
    loadStatistics();
    loadStatisticsByType("Medicina General", selectedTipo);
    getMspForms();
  }, []);

  useEffect(() => {
    loadStatisticsByType("Medicina General", selectedTipo);
  }, [selectedTipo]);

  useEffect(() => {}, [statisticsByType]);

  const handleSearch = async (term: string) => {
    setSearchTerm(term);
    searchPatients(term);
  };
  const [cedulaInput, setCedulaInput] = useState("");

  const [formulariosCompletados, setFormulariosCompletados] = useState<{
    [key: string]: any[];
  }>({});
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    id: "",
    cedula: "",
    nombres: "",
    apellidos: "",
    genero: "" as "Masculino" | "Femenino" | "Otro",
    tipoPaciente: "" as "general" | "ocupacional",
    fecha_nacimiento: "",
    direccion: "",
    email: "",
    telefono: "",
  });

  const handleSaveEdit = (id: string, patiendData: any) => {
    if (!id) {
      handleCreatePatient(patiendData);
    } else {
      handleUpdatePatient(id, patiendData);
    }
  };
  const handleCreatePatient = async (patientData: any) => {
    const newPatient = {
      id: Date.now().toString(),
      ...patientData,
      ultimaConsulta: "Nunca",
      alertas: [],
    };
    const { ok, message } = await createPatient(newPatient);
    if (ok) {
      toast.success(message);
      setShowNewPatient(false);
      resetFormData();
    } else {
      toast.error(message);
    }
  };

  const handleUpdatePatient = async (id: string, patientData: any) => {
    const { ok, message } = await updatePatient(id, patientData);
    if (ok) {
      toast.success(message);
      setShowNewPatient(false);
      resetFormData();
    } else {
      toast.error(message);
    }
  };

  const handleCloseModal = () => {
    setShowNewPatient(false);
    resetFormData();
  };

  const resetFormData = () => {
    setFormData({
      id: "",
      cedula: "",
      nombres: "",
      apellidos: "",
      genero: "" as "Masculino" | "Femenino" | "Otro",
      tipoPaciente: "" as "general" | "ocupacional",
      fecha_nacimiento: "",
      direccion: "",
      email: "",
      telefono: "",
    });
  };

  const {
    history: formHistory,
    loadFormHistory,
    deleteForm,
  } = useFormHistory(); // 👈 AGREGAR deleteForm

  const handleGetPatientForms = async (patientId: string) => {
    await loadFormHistory(user?.id ?? "", patientId);
  };
  /********************************************************************* */
  const handleSelectedPatient = async (patient: Patient) => {
    setSelectedPatient(patient);
    setIsLoadingHistory(true);
    try {
      await handleGetPatientForms(patient.id);
    } finally {
      setIsLoadingHistory(false);
    }
  };
  const handleCloseHistoryModal = () => {
    setPatientForms([]);
    setSelectedPatient(null);
  };
  /********************************************************************* */
  const handleSelectedPatientAlerts = async (patient: Patient) => {
    setSelectedPatient(patient);
    setIsLoadingAlerts(true);
    try {
      await handleGetPatientForms(patient.id);
    } finally {
      setIsLoadingAlerts(false);
    }
  };

  const handleCloseModalAlert = () => {
    setIsLoadingAlerts(false);
    setSelectedPatient([]);
  };

  /************************************************************** */
  useEffect(() => {
    if (selectedPatient) {
      handleGetPatientForms(selectedPatient.id);
    }
  }, [selectedPatient]);

  useEffect(() => {
    if (formHistory.length > 0) {
      setPatientForms(formHistory);
    }
  }, [formHistory]);

  const handleGoToForm = (formulario: any, cedula: string) => {
    setIsEditingForm(true);
    setEditingFormId(formulario.id);

    sessionStorage.setItem("formData", JSON.stringify(formulario.data));
    sessionStorage.setItem("idForm", formulario.id);
    sessionStorage.setItem("cedula", cedula);
    sessionStorage.setItem("action", "edit");
    sessionStorage.setItem(
      "patientId",
      formulario.patientId || selectedPatient?.id || "",
    );

    router.push(
      `/doctor/medicina-general/forms/${formulario.formCode}?${formulario.id}`,
    );
  };

  // 👇 AGREGAR ESTA FUNCIÓN NUEVA
  const handleDeleteForm = async () => {
    if (!formToDelete) return;

    const { ok, message } = await deleteForm(formToDelete.id);

    if (ok) {
      toast.success(message);
      setDeleteFormConfirmOpen(false);
      setFormToDelete(null);
      // Recargar el historial del paciente actual
      if (selectedPatient) {
        await handleGetPatientForms(selectedPatient.id);
      }
    } else {
      toast.error(message);
    }
  };

  const completarFormularioMSP = (
    codigoFormulario: string,
    nombreFormulario: string,
    cedulaPaciente: string,
    tipoFormulario: string,
  ) => {
    // Validar cédula
    try {
      cedulaSchema.parse(cedulaPaciente);
    } catch (error: any) {
      if (error instanceof ZodError) {
        error.errors.forEach((error) => {
          toast.error(error.message);
        });
      } else {
        toast.error(error.message);
      }
      return;
    }

    // Buscar paciente en el estado local
    const paciente = patients.find((p) => p.cedula === cedulaPaciente);

    if (!paciente) {
      toast.error("Paciente no encontrado en el sistema");
      return;
    }

    // Guardar datos en sessionStorage
    sessionStorage.setItem(
      "patientData",
      JSON.stringify({
        id: paciente.id,
        cedula: paciente.cedula,
        nombres: paciente.nombres,
        apellidos: paciente.apellidos,
        edad: paciente.edad,
        genero: paciente.genero,
        fechaNacimiento: paciente.fechaNacimiento,
        direccion: paciente.direccion || "",
        telefono: paciente.telefono || "",
        email: paciente.email || "",
        tipoPaciente: paciente.tipoPaciente,
      }),
    );

    sessionStorage.setItem("action", "create");
    sessionStorage.setItem("cedula", cedulaPaciente);

    // Navegar al formulario
    router.push(
      `/doctor/medicina-general/forms/${codigoFormulario}?cedula=${cedulaPaciente}`,
    );
  };

  const handleStatistics = async () => {
    await loadStatisticsByType("Medicina Genreal", "ocupacional");
    if (statisticsByType) {
      console.log(" 🎃 - INFO - loadStatistics: ", statisticsByType);
    }
  };

  const FullscreenLoadingOverlay = ({ message }: { message: string }) => (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-white/70 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-3 px-6 py-5 rounded-2xl border border-medical-gray-200 bg-white shadow-medical">
        <Loader2 className="w-8 h-8 animate-spin text-medical-blue" />
        <p className="text-sm text-medical-gray-700 font-medium">{message}</p>
        <p className="text-xs text-medical-gray-500">
          No cierres esta ventana, estamos preparando tu formulario…
        </p>
      </div>
    </div>
  );

  const ConsultationFormModal = ({ consultation }: { consultation: any }) => (
    <Dialog open={showConsultationForm} onOpenChange={setShowConsultationForm}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto bg-white border-0 shadow-medical-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2 text-medical-blue">
            <FileText className="w-5 h-5" />
            <span>
              Formulario de Consulta - {consultation.fecha} {consultation.hora}
            </span>
          </DialogTitle>
          <DialogDescription className="text-medical-gray-600">
            {(() => {
              const formulariosOcupacionales = [
                "MSP-077",
                "MSP-078",
                "MSP-079",
                "MSP-080",
                "MSP-081",
                "RX-001",
                "LAB-CLINICO",
                "MSP-RECETA",
              ];

              const esOcupacional = formulariosOcupacionales.some(
                (codigo) =>
                  consultation.formularioData?.codigo?.includes(codigo) ||
                  consultation.tipo?.includes(codigo) ||
                  consultation.formCode?.includes(codigo),
              );

              if (esOcupacional) {
                return "Detalles del formulario";
              } else {
                return `${consultation.motivo} | Diagnóstico: ${consultation.diagnostico}`;
              }
            })()}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <Card className="border-medical-gray-200 shadow-medical">
            <CardHeader className="bg-medical-blue-light/20">
              <CardTitle className="text-lg text-medical-blue">
                Datos del Paciente
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 pt-6">
              <div>
                <Label className="font-medium text-medical-gray-700">
                  Nombres:
                </Label>
                <p className="text-medical-gray-800">
                  {consultation.formularioData?.nombres}
                </p>
              </div>
              <div>
                <Label className="font-medium text-medical-gray-700">
                  Cédula:
                </Label>
                <p className="text-medical-gray-800 font-mono">
                  {consultation.formularioData?.cedula}
                </p>
              </div>
              <div>
                <Label className="font-medium text-medical-gray-700">
                  Edad:
                </Label>
                <p className="text-medical-gray-800">
                  {consultation.formularioData?.edad} años
                </p>
              </div>
              <div>
                <Label className="font-medium text-medical-gray-700">
                  Sexo:
                </Label>
                <p className="text-medical-gray-800">
                  {consultation.formularioData?.sexo}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end space-x-2 pt-4 border-t border-medical-gray-200">
          <Button
            variant="outline"
            onClick={() => setShowConsultationForm(false)}
            className="border-medical-gray-300 text-medical-gray-700 hover:bg-medical-gray-100"
          >
            Cerrar
          </Button>
          <Button className="bg-medical-blue hover:bg-medical-blue-dark text-white shadow-medical">
            <Download className="w-4 h-4 mr-2" />
            Descargar PDF
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );

  const PatientHistoryModal = ({
    isLoading,
    patient,
  }: {
    isLoading: boolean;
    patient: any;
  }) => (
    <DialogContent
      className={`max-w-4xl max-h-[80vh] overflow-y-auto bg-white border-0 shadow-medical-lg transition-opacity duration-300 ${
        isLoading ? "opacity-0" : "opacity-100"
      }`}
      onInteractOutside={handleCloseHistoryModal}
      onEscapeKeyDown={handleCloseHistoryModal}
    >
      <DialogHeader>
        <DialogTitle className="flex items-center space-x-2 text-medical-blue">
          <User className="w-5 h-5" />
          <span>
            Historial Medicina General - {selectedPatient?.nombres}{" "}
            {selectedPatient?.apellidos}
          </span>
        </DialogTitle>
        <DialogDescription className="text-medical-gray-600">
          Cédula: <span className="font-mono">{selectedPatient?.cedula}</span> |
          Edad: {selectedPatient?.edad} años | Género: {selectedPatient?.genero}{" "}
          | Tipo:{" "}
          <Badge
            variant={
              patient.tipoPaciente === "ocupacional" ? "default" : "secondary"
            }
            className={
              patient.tipoPaciente === "ocupacional"
                ? "bg-medical-blue text-white"
                : "bg-medical-green text-white"
            }
          >
            {patient.tipoPaciente === "general" ? "General" : "Ocupacional"}
          </Badge>
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-4">
        <Card className="border-medical-gray-200 shadow-medical">
          <CardHeader className="bg-gradient-to-r from-medical-blue-light/20 to-medical-celeste-light/20">
            <CardTitle className="text-lg text-medical-blue">
              Formularios MSP Completados
            </CardTitle>
            <CardDescription className="text-medical-gray-600">
              Historial de formularios médicos del paciente
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            {isLoading ? (
              <div className="text-center py-8">
                <div className="w-8 h-8 border-4 border-medical-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-medical-gray-600">
                  Cargando historial del paciente...
                </p>
              </div>
            ) : patientForms && patientForms.length > 0 ? (
              <div className="space-y-4">
                {patientForms
                  .filter((formulario) =>
                    [
                      "LAB-CLINICO",
                      "MSP-008",
                      "MSP-077",
                      "MSP-078",
                      "MSP-079",
                      "MSP-080",
                      "MSP-081",
                      "RX-001",
                      "MSP-RECETA",
                    ].includes(formulario.formCode),
                  )
                  .map((formulario, index) => {
                    const fecha = new Date(formulario.completionDate);
                    const fechaCompletado = fecha.toLocaleDateString("es-ES");
                    const horaCompletado = fecha.toLocaleTimeString("es-ES", {
                      hour: "2-digit",
                      minute: "2-digit",
                    });

                    // Fecha y hora de última modificación (actualizada)
                    const fechaModificacion = formulario.lastModified
                      ? new Date(formulario.lastModified)
                      : new Date(); // Si no existe, usar fecha actual
                    const fechaUltimaModificacion =
                      fechaModificacion.toLocaleDateString("es-ES");
                    const horaUltimaModificacion =
                      fechaModificacion.toLocaleTimeString("es-ES", {
                        hour: "2-digit",
                        minute: "2-digit",
                      });

                    return (
                      <Card
                        key={formulario.id}
                        className="border-l-4 border-medical-blue bg-gradient-to-r from-medical-blue-light/10 to-transparent hover:shadow-medical transition-all duration-300"
                        style={{ animationDelay: `${index * 100}ms` }}
                      >
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-2">
                                <FileText className="w-5 h-5 text-medical-blue" />
                                <h3 className="font-medium text-lg text-medical-gray-800">
                                  {formulario.formName}
                                </h3>
                                <Badge
                                  variant="outline"
                                  className="text-medical-blue border-medical-blue bg-medical-blue-light/20"
                                >
                                  {formulario.formCode}
                                </Badge>
                                <Badge
                                  className={
                                    formulario.formType === "general"
                                      ? "bg-medical-green text-white"
                                      : formulario.formType === "ocupacional"
                                        ? "bg-medical-blue text-white"
                                        : "bg-medical-red text-white"
                                  }
                                >
                                  {formulario.formType.charAt(0).toUpperCase() +
                                    formulario.formType.slice(1).toLowerCase()}
                                </Badge>
                              </div>

                              <div className="grid grid-cols-2 gap-4 text-sm text-medical-gray-600 mb-3">
                                <div className="p-2 bg-medical-blue-light/20 rounded">
                                  <span className="font-medium text-medical-blue">
                                    Creado:
                                  </span>{" "}
                                  {fechaCompletado} - {horaCompletado}
                                </div>
                                <div className="p-2 bg-medical-green-light/20 rounded">
                                  <span className="font-medium text-medical-green-dark">
                                    Última modificación:
                                  </span>{" "}
                                  {fechaUltimaModificacion} -{" "}
                                  {horaUltimaModificacion}
                                </div>

                                <div className="col-span-2 p-2 bg-medical-celeste-light/20 rounded">
                                  <span className="font-medium text-medical-blue">
                                    Médico:
                                  </span>{" "}
                                  {formulario.doctorName}
                                </div>

                                {/* Motivo de Consulta y Diagnóstico - Solo para formularios NO ocupacionales */}
                                {(() => {
                                  const formulariosOcupacionales = [
                                    "MSP-077",
                                    "MSP-078",
                                    "MSP-079",
                                    "MSP-080",
                                    "MSP-081",
                                    "RX-001",
                                    "LAB-CLINICO",
                                    "MSP-RECETA",
                                  ];
                                  const esOcupacional =
                                    formulariosOcupacionales.includes(
                                      formulario.formCode,
                                    );

                                  if (!esOcupacional) {
                                    return <></>;
                                  }
                                  return null;
                                })()}
                              </div>

                              <div className="flex space-x-2">
                                {/* Botón Editar */}
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() =>
                                    handleGoToForm(formulario, patient.cedula)
                                  }
                                  disabled={isEditingForm}
                                  className={`border-medical-orange text-medical-orange hover:bg-medical-orange hover:text-white transition-all duration-300
      ${isEditingForm && editingFormId === formulario.id ? "opacity-90" : ""}`}
                                >
                                  {isEditingForm &&
                                  editingFormId === formulario.id ? (
                                    <>
                                      <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                                      Abriendo…
                                    </>
                                  ) : (
                                    <>
                                      <Edit className="w-4 h-4 mr-1" />
                                      Editar
                                    </>
                                  )}
                                </Button>

                                {/* 👇 NUEVO: Botón Eliminar */}
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setFormToDelete(formulario);
                                    setDeleteFormConfirmOpen(true);
                                  }}
                                  disabled={isEditingForm}
                                  className="border-medical-red text-medical-red hover:bg-medical-red hover:text-white transition-all duration-300"
                                >
                                  <Trash2 className="w-4 h-4 mr-1" />
                                  Eliminar
                                </Button>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
              </div>
            ) : (
              <div className="text-center py-8 text-medical-gray-500">
                <div className="w-16 h-16 bg-medical-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-8 h-8 text-medical-gray-400" />
                </div>
                <h3 className="text-lg font-medium mb-2 text-medical-gray-700">
                  No hay formularios completados
                </h3>
                <p className="text-sm mb-4 text-medical-gray-600">
                  Este paciente aún no tiene formularios MSP completados
                </p>
                <Button
                  onClick={() => {
                    handleCloseHistoryModal();
                    setActiveTab("forms");
                  }}
                  className="bg-medical-blue hover:bg-medical-blue-dark text-white shadow-medical"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Completar Primer Formulario
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DialogContent>
  );

  if (isLoadingMspForms) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-medical-gray-50 via-white to-medical-blue-light/20 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-medical-blue rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Stethoscope className="w-8 h-8 text-white" />
          </div>
          <p className="text-medical-gray-600">Cargando pacientes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-medical-gray-50 via-white to-medical-blue-light/20">
      <div className="bg-white/95 backdrop-blur-sm shadow-medical border-b border-medical-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center">
                <Image
                  src="/epema.png"
                  alt="Logo EPEMA"
                  width={48}
                  height={48}
                  className="object-contain"
                  priority
                />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-medical-blue to-medical-blue-dark bg-clip-text text-transparent">
                  Panel Medicina General
                </h1>
                <p className="text-sm text-medical-gray-600 font-medium">
                  {doctorProfile.nombres} - {doctorProfile.especialidad}
                </p>
              </div>
            </div>
            <Link href="/">
              <Button
                variant="outline"
                size="sm"
                className="border-medical-gray-300 text-medical-gray-700"
                onClick={async () => {
                  await logout();
                }}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Cerrar Sesión
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-6"
        >
          <TabsList className="grid w-full grid-cols-4 bg-white/80 backdrop-blur-sm border border-medical-gray-200 shadow-medical">
            <TabsTrigger
              value="patients"
              className="flex items-center space-x-2 data-[state=active]:bg-medical-blue data-[state=active]:text-white transition-all duration-300"
            >
              <Users className="w-4 h-4" />
              <span>Pacientes</span>
            </TabsTrigger>
            <TabsTrigger
              value="forms"
              className="flex items-center space-x-2 data-[state=active]:bg-medical-blue data-[state=active]:text-white transition-all duration-300"
            >
              <FileText className="w-4 h-4" />
              <span>Formularios MSP</span>
            </TabsTrigger>
            <TabsTrigger
              value="reports"
              className="flex items-center space-x-2 data-[state=active]:bg-medical-blue data-[state=active]:text-white transition-all duration-300"
            >
              <BarChart3 className="w-4 h-4" />
              <span>Dashboard</span>
            </TabsTrigger>
            <TabsTrigger
              value="profile"
              className="flex items-center space-x-2 data-[state=active]:bg-medical-blue data-[state=active]:text-white transition-all duration-300"
            >
              <User className="w-4 h-4" />
              <span>Mi Perfil</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="patients" className="space-y-6 animate-fade-in">
            <Card className="border-medical-gray-200 shadow-medical-lg bg-white/95 backdrop-blur-sm">
              <CardHeader className="bg-gradient-to-r from-medical-blue-light/20 to-medical-celeste-light/20 border-b border-medical-gray-200">
                <CardTitle className="text-medical-blue">
                  Gestión de Pacientes
                </CardTitle>
                <CardDescription className="text-medical-gray-600">
                  Busque y gestione el historial clínico de sus pacientes
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2 mb-6">
                  <Search className="w-4 h-4 text-medical-gray-400" />
                  <Input
                    placeholder="Buscar por nombre, apellido o cédula..."
                    value={searchTerm}
                    onChange={(e) => handleSearch(e.target.value)}
                    className="flex-1 border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20 transition-all duration-300"
                  />
                  <Button
                    onClick={() => setShowNewPatient(true)}
                    className="bg-medical-green-dark hover:bg-medical-green text-white shadow-success transform hover:scale-105 transition-all duration-300"
                  >
                    <UserPlus className="w-4 h-4 mr-2" />
                    Nuevo Paciente
                  </Button>
                </div>

                <div className="space-y-4">
                  {patients &&
                    patients.map((patient, index) => (
                      <Card
                        key={patient.id}
                        className="hover:shadow-medical-lg transition-all duration-300 transform hover:scale-[1.02] border-medical-gray-200 bg-gradient-to-r from-white to-medical-blue-light/5 animate-fade-in"
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <Avatar className="w-12 h-12 border-2 border-medical-blue/20">
                                <AvatarFallback className="bg-gradient-to-br from-medical-blue-light to-medical-celeste text-medical-blue font-semibold">
                                  {patient.nombres.charAt(0)}
                                  {patient.apellidos.charAt(0)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <h3 className="font-semibold text-medical-gray-800">
                                  {patient.nombres} {patient.apellidos}
                                </h3>
                                <p className="text-sm text-medical-gray-600">
                                  Cédula:{" "}
                                  <span className="font-mono">
                                    {patient.cedula}
                                  </span>{" "}
                                  | {patient.edad} años | {patient.genero}
                                </p>
                                <div className="flex items-center space-x-2 mt-1">
                                  <Badge
                                    variant={
                                      patient.tipoPaciente === "ocupacional"
                                        ? "default"
                                        : "secondary"
                                    }
                                    className={
                                      patient.tipoPaciente === "ocupacional"
                                        ? "bg-medical-blue text-white"
                                        : "bg-medical-green text-white"
                                    }
                                  >
                                    {patient.tipoPaciente === "general"
                                      ? "General"
                                      : "Ocupacional"}
                                  </Badge>
                                  <span className="text-sm text-medical-gray-500">
                                    Última consulta:{" "}
                                    {patient.ultimaConsultaReal}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button
                                onClick={() => {
                                  setFormData({
                                    id: patient.id,
                                    cedula: patient.cedula,
                                    nombres: patient.nombres,
                                    apellidos: patient.apellidos,
                                    genero: patient.genero,
                                    tipoPaciente: patient.tipoPaciente,
                                    fecha_nacimiento:
                                      patient.fechaNacimiento ?? "",
                                    direccion: patient.direccion ?? "",
                                    email: patient.email ?? "",
                                    telefono: patient.telefono ?? "",
                                  });
                                  setShowNewPatient(true);
                                }}
                                variant="outline"
                                size="sm"
                                className="border-medical-orange text-medical-orange hover:bg-medical-orange hover:text-white transition-all duration-300"
                              >
                                <Edit className="w-4 h-4 mr-1" />
                                Editar
                              </Button>
                              <Dialog
                                onOpenChange={(open: any) =>
                                  !open && setPatientForms([])
                                }
                              >
                                <DialogTrigger asChild>
                                  <Button
                                    onClick={() =>
                                      handleSelectedPatient(patient)
                                    }
                                    className="bg-medical-blue hover:bg-medical-blue-dark text-white shadow-medical transform hover:scale-105 transition-all duration-300"
                                  >
                                    <Eye className="w-4 h-4 mr-2" />
                                    Ver Historial
                                  </Button>
                                </DialogTrigger>
                                {selectedPatient && (
                                  <PatientHistoryModal
                                    isLoading={isLoadingHistory}
                                    patient={selectedPatient}
                                  />
                                )}
                              </Dialog>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="forms" className="space-y-6 animate-fade-in">
            <Card className="border-medical-gray-200 shadow-medical-lg bg-white/95 backdrop-blur-sm">
              <CardHeader className="bg-gradient-to-r from-medical-blue-light/20 to-medical-celeste-light/20 border-b border-medical-gray-200">
                <CardTitle className="text-medical-blue">
                  Formularios Oficiales MSP - Medicina General
                </CardTitle>
                <CardDescription className="text-medical-gray-600">
                  Formularios organizados por tipo de paciente
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <Tabs defaultValue="generales" className="space-y-4">
                  <TabsList className="grid w-full grid-cols-4 bg-white/80 backdrop-blur-sm border border-medical-gray-200">
                    <TabsTrigger
                      value="generales"
                      className="flex items-center space-x-2 data-[state=active]:bg-medical-green data-[state=active]:text-white transition-all duration-300"
                    >
                      <span>Pacientes Generales</span>
                    </TabsTrigger>
                    <TabsTrigger
                      value="ocupacionales"
                      className="flex items-center space-x-2 data-[state=active]:bg-medical-blue data-[state=active]:text-white transition-all duration-300"
                    >
                      <span>Pacientes Ocupacionales</span>
                    </TabsTrigger>
                    <TabsTrigger
                      value="radiografia"
                      className="flex items-center space-x-2 data-[state=active]:bg-medical-celeste data-[state=active]:text-white transition-all duration-300"
                    >
                      <span>Exámenes</span>
                    </TabsTrigger>
                    <TabsTrigger
                      value="recetario"
                      className="flex items-center space-x-2 data-[state=active]:bg-medical-celeste data-[state=active]:text-white transition-all duration-300"
                    >
                      <span>Recetario</span>
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="generales" className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {mspForms &&
                        mspForms
                          .filter((form) => form.tipo === "general")
                          .map((form, index) => (
                            <Card
                              key={form.id}
                              className="hover:shadow-medical-lg transition-all duration-300 cursor-pointer border-medical-green/30 bg-gradient-to-br from-white to-medical-green-light/10 transform hover:scale-105 animate-fade-in"
                              style={{ animationDelay: `${index * 100}ms` }}
                            >
                              <CardContent className="p-4">
                                <div className="flex items-start justify-between mb-3">
                                  <FileText className="w-8 h-8 text-medical-green-dark" />
                                  <Badge
                                    variant="outline"
                                    className="text-medical-green-dark border-medical-green bg-medical-green-light/20"
                                  >
                                    {form.codigo}
                                  </Badge>
                                </div>
                                <h3 className="font-medium mb-2 text-medical-gray-800">
                                  {form.nombre}
                                </h3>
                                <div className="flex space-x-2">
                                  <Dialog
                                    open={isOpen === form.id}
                                    onOpenChange={(open) =>
                                      setIsOpen(open ? form.id : null)
                                    }
                                  >
                                    <DialogTrigger asChild>
                                      <Button
                                        size="sm"
                                        className="w-full bg-medical-green-dark hover:bg-medical-green text-white shadow-success"
                                      >
                                        <Plus className="w-4 h-4 mr-1" />
                                        Llenar
                                      </Button>
                                    </DialogTrigger>
                                    <DialogContent className="bg-white border-0 shadow-medical-lg">
                                      <DialogHeader>
                                        <DialogTitle className="text-medical-blue">
                                          Completar {form.nombre}
                                        </DialogTitle>
                                        <DialogDescription className="text-medical-gray-600">
                                          Ingrese la cédula del paciente GENERAL
                                          para completar este formulario
                                        </DialogDescription>
                                      </DialogHeader>
                                      <div className="space-y-4">
                                        <div>
                                          <Label className="text-medical-gray-700 font-medium">
                                            Cédula del Paciente General
                                          </Label>
                                          <Input
                                            placeholder="1234567890"
                                            value={cedulaInput}
                                            onInput={(e) => {
                                              const input =
                                                e.target as HTMLInputElement;
                                              input.value = input.value.replace(
                                                /\D/g,
                                                "",
                                              );
                                            }}
                                            onChange={(e) =>
                                              setCedulaInput(e.target.value)
                                            }
                                            maxLength={10}
                                            className="border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20"
                                          />
                                        </div>
                                        <div className="flex space-x-2">
                                          <Button
                                            onClick={() => {
                                              if (
                                                cedulaInput &&
                                                cedulaInput.length === 10
                                              ) {
                                                const paciente =
                                                  patients &&
                                                  patients.find(
                                                    (p) =>
                                                      p.cedula === cedulaInput,
                                                  );
                                                if (
                                                  paciente &&
                                                  paciente.tipoPaciente ===
                                                    "general"
                                                ) {
                                                  completarFormularioMSP(
                                                    form.codigo,
                                                    form.nombre,
                                                    cedulaInput,
                                                    "general",
                                                  );
                                                  setCedulaInput("");
                                                  setIsOpen(null);
                                                } else {
                                                  toast.error(
                                                    "Este formulario solo puede ser llenado para pacientes generales",
                                                  );
                                                }
                                              }
                                            }}
                                            className="flex-1 bg-medical-green-dark hover:bg-medical-green text-white shadow-success"
                                          >
                                            Completar Formulario
                                          </Button>
                                          <Button
                                            variant="outline"
                                            className="flex-1 border-medical-gray-300 text-medical-gray-700 hover:bg-medical-gray-100 bg-transparent"
                                            onClick={() => {
                                              setCedulaInput("");
                                              setIsOpen(null);
                                            }}
                                          >
                                            Cancelar
                                          </Button>
                                        </div>
                                      </div>
                                    </DialogContent>
                                  </Dialog>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="ocupacionales" className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {mspForms &&
                        mspForms
                          .filter(
                            (form) =>
                              form.tipo === "ocupacional" && form.activo === 1,
                          )
                          .map((form, index) => (
                            <Card
                              key={form.id}
                              className="hover:shadow-medical-lg transition-all duration-300 cursor-pointer border-medical-blue/30 bg-gradient-to-br from-white to-medical-blue-light/10 transform hover:scale-105 animate-fade-in"
                              style={{ animationDelay: `${index * 100}ms` }}
                            >
                              <CardContent className="p-4">
                                <div className="flex items-start justify-between mb-3">
                                  <FileText className="w-8 h-8 text-medical-blue" />
                                  <Badge
                                    variant="outline"
                                    className="text-medical-blue border-medical-blue bg-medical-blue-light/20"
                                  >
                                    {form.codigo}
                                  </Badge>
                                </div>
                                <h3 className="font-medium mb-2 text-medical-gray-800">
                                  {form.nombre}
                                </h3>
                                <div className="flex space-x-2">
                                  <Dialog
                                    open={isOpen === form.id}
                                    onOpenChange={(open) =>
                                      setIsOpen(open ? form.id : null)
                                    }
                                  >
                                    <DialogTrigger asChild>
                                      <Button
                                        size="sm"
                                        className="w-full bg-medical-blue hover:bg-medical-blue-dark text-white shadow-medical"
                                      >
                                        <Plus className="w-4 h-4 mr-1" />
                                        Llenar
                                      </Button>
                                    </DialogTrigger>
                                    <DialogContent className="bg-white border-0 shadow-medical-lg">
                                      <DialogHeader>
                                        <DialogTitle className="text-medical-blue">
                                          Completar {form.nombre}
                                        </DialogTitle>
                                        <DialogDescription className="text-medical-gray-600">
                                          Ingrese la cédula del paciente
                                          OCUPACIONAL para completar este
                                          formulario
                                        </DialogDescription>
                                      </DialogHeader>
                                      <div className="space-y-4">
                                        <div>
                                          <Label className="text-medical-gray-700 font-medium">
                                            Cédula del Paciente Ocupacional
                                          </Label>
                                          <Input
                                            placeholder="1234567890"
                                            value={cedulaInput}
                                            onInput={(e) => {
                                              const input =
                                                e.target as HTMLInputElement;
                                              input.value = input.value.replace(
                                                /\D/g,
                                                "",
                                              );
                                            }}
                                            onChange={(e) =>
                                              setCedulaInput(e.target.value)
                                            }
                                            maxLength={10}
                                            className="border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20"
                                          />
                                        </div>
                                        <div className="flex space-x-2">
                                          <Button
                                            onClick={() => {
                                              if (
                                                cedulaInput &&
                                                cedulaInput.length === 10
                                              ) {
                                                const paciente =
                                                  patients &&
                                                  patients.find(
                                                    (p) =>
                                                      p.cedula === cedulaInput,
                                                  );
                                                if (
                                                  paciente &&
                                                  paciente.tipoPaciente ===
                                                    "ocupacional"
                                                ) {
                                                  completarFormularioMSP(
                                                    form.codigo,
                                                    form.nombre,
                                                    cedulaInput,
                                                    "ocupacional",
                                                  );
                                                  setCedulaInput("");
                                                  setIsOpen(null);
                                                } else {
                                                  toast.error(
                                                    "Este formulario solo puede ser llenado para pacientes ocupacionales",
                                                  );
                                                }
                                              }
                                            }}
                                            className="flex-1 bg-medical-blue hover:bg-medical-blue-dark text-white shadow-medical"
                                          >
                                            Completar Formulario
                                          </Button>
                                          <Button
                                            variant="outline"
                                            className="flex-1 border-medical-gray-300 text-medical-gray-700 hover:bg-medical-gray-100 bg-transparent"
                                            onClick={() => {
                                              setCedulaInput("");
                                              setIsOpen(null);
                                            }}
                                          >
                                            Cancelar
                                          </Button>
                                        </div>
                                      </div>
                                    </DialogContent>
                                  </Dialog>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="radiografia" className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {mspForms &&
                        mspForms
                          .filter(
                            (form) =>
                              form.tipo === "radiografia" &&
                              form.especialidad === "Medicina General" &&
                              form.activo === 1,
                          )
                          .map((form, index) => (
                            <Card
                              key={form.id}
                              className="hover:shadow-medical-lg transition-all duration-300 cursor-pointer border-medical-blue/30 bg-gradient-to-br from-white to-medical-blue-light/10 transform hover:scale-105 animate-fade-in"
                              style={{ animationDelay: `${index * 100}ms` }}
                            >
                              <CardContent className="p-4">
                                <div className="flex items-start justify-between mb-3">
                                  <FileText className="w-8 h-8 text-medical-blue" />
                                  <Badge
                                    variant="outline"
                                    className="text-medical-blue border-medical-blue bg-medical-blue-light/20"
                                  >
                                    {form.codigo}
                                  </Badge>
                                </div>
                                <h3 className="font-medium mb-2 text-medical-gray-800">
                                  {form.nombre}
                                </h3>
                                <div className="flex space-x-2">
                                  <Dialog
                                    open={isOpen === form.id}
                                    onOpenChange={(open) =>
                                      setIsOpen(open ? form.id : null)
                                    }
                                  >
                                    <DialogTrigger asChild>
                                      <Button
                                        size="sm"
                                        className="w-full bg-medical-blue hover:bg-medical-blue-dark text-white shadow-medical"
                                      >
                                        <Plus className="w-4 h-4 mr-1" />
                                        Llenar
                                      </Button>
                                    </DialogTrigger>
                                    <DialogContent className="bg-white border-0 shadow-medical-lg">
                                      <DialogHeader>
                                        <DialogTitle className="text-medical-blue">
                                          Completar {form.nombre}
                                        </DialogTitle>
                                        <DialogDescription className="text-medical-gray-600">
                                          Ingrese la cédula del paciente para
                                          completar este formulario
                                        </DialogDescription>
                                      </DialogHeader>
                                      <div className="space-y-4">
                                        <div>
                                          <Label className="text-medical-gray-700 font-medium">
                                            Cédula del Paciente
                                          </Label>
                                          <Input
                                            placeholder="1234567890"
                                            value={cedulaInput}
                                            onChange={(e) =>
                                              setCedulaInput(e.target.value)
                                            }
                                            maxLength={10}
                                            className="border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20"
                                          />
                                        </div>
                                        <div className="flex space-x-2">
                                          <Button
                                            onClick={() => {
                                              if (
                                                cedulaInput &&
                                                cedulaInput.length === 10
                                              ) {
                                                const paciente =
                                                  patients &&
                                                  patients.find(
                                                    (p) =>
                                                      p.cedula === cedulaInput,
                                                  );
                                                if (paciente) {
                                                  completarFormularioMSP(
                                                    form.codigo,
                                                    form.nombre,
                                                    cedulaInput,
                                                    "ocupacional",
                                                  );
                                                  setCedulaInput("");
                                                  setIsOpen(null);
                                                } else {
                                                  toast.error(
                                                    "Este formulario solo puede ser llenado para pacientes ocupacionales",
                                                  );
                                                }
                                              }
                                            }}
                                            className="flex-1 bg-medical-blue hover:bg-medical-blue-dark text-white shadow-medical"
                                          >
                                            Completar Formulario
                                          </Button>
                                          <Button
                                            variant="outline"
                                            className="flex-1 border-medical-gray-300 text-medical-gray-700 hover:bg-medical-gray-100 bg-transparent"
                                            onClick={() => {
                                              setCedulaInput("");
                                              setIsOpen(null);
                                            }}
                                          >
                                            Cancelar
                                          </Button>
                                        </div>
                                      </div>
                                    </DialogContent>
                                  </Dialog>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="recetario" className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <Card className="hover:shadow-medical-lg transition-all duration-300 cursor-pointer border-medical-celeste/30 bg-gradient-to-br from-white to-medical-celeste-light/10 transform hover:scale-105">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-3">
                            <FileText className="w-8 h-8 text-medical-blue" />
                            <Badge
                              variant="outline"
                              className="text-medical-blue border-medical-celeste bg-medical-celeste-light/20"
                            >
                              {isLoadingMspForms && <div>Cargando...</div>}
                              {mspForms &&
                                mspForms.find(
                                  (form) =>
                                    form.especialidad === "Medicina General" &&
                                    form.tipo === "receta",
                                )?.codigo}
                            </Badge>
                          </div>
                          <h3 className="font-medium mb-2 text-medical-gray-800">
                            {mspForms &&
                              mspForms.find(
                                (form) =>
                                  form.especialidad === "Medicina General" &&
                                  form.tipo === "receta",
                              )?.nombre}
                          </h3>
                          <div className="flex space-x-2">
                            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                              <DialogTrigger asChild>
                                <Button
                                  size="sm"
                                  className="w-full bg-medical-blue hover:bg-medical-blue-dark text-white shadow-medical"
                                >
                                  <Plus className="w-4 h-4 mr-1" />
                                  Llenar
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="bg-white border-0 shadow-medical-lg">
                                <DialogHeader>
                                  <DialogTitle className="text-medical-blue">
                                    Completar{" "}
                                    {mspForms &&
                                      mspForms.find(
                                        (form) =>
                                          form.especialidad ===
                                            "Medicina General" &&
                                          form.tipo === "receta",
                                      )?.nombre}
                                  </DialogTitle>
                                  <DialogDescription className="text-medical-gray-600">
                                    Ingrese la cédula del paciente para
                                    completar el recetario
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4">
                                  <div>
                                    <Label className="text-medical-gray-700 font-medium">
                                      Cédula del Paciente
                                    </Label>
                                    <Input
                                      placeholder="1234567890"
                                      value={cedulaInput}
                                      onChange={(e) =>
                                        setCedulaInput(e.target.value)
                                      }
                                      maxLength={10}
                                      className="border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20"
                                    />
                                  </div>
                                  <div className="flex space-x-2">
                                    <Button
                                      onClick={() => {
                                        if (
                                          cedulaInput &&
                                          cedulaInput.length === 10
                                        ) {
                                          const paciente =
                                            patients &&
                                            patients.find(
                                              (p) => p.cedula === cedulaInput,
                                            );
                                          if (paciente) {
                                            completarFormularioMSP(
                                              (mspForms &&
                                                mspForms.find(
                                                  (form) =>
                                                    form.especialidad ===
                                                      "Medicina General" &&
                                                    form.tipo === "receta",
                                                )?.codigo) ||
                                                "",
                                              (mspForms &&
                                                mspForms.find(
                                                  (form) =>
                                                    form.especialidad ===
                                                      "Medicina General" &&
                                                    form.tipo === "receta",
                                                )?.nombre) ||
                                                "",
                                              cedulaInput,
                                              "receta",
                                            );
                                            setCedulaInput("");
                                            setIsOpen(false);
                                          } else {
                                            toast.error(
                                              "Paciente no encontrado",
                                            );
                                          }
                                        }
                                      }}
                                      className="flex-1 bg-medical-blue hover:bg-medical-blue-dark text-white shadow-medical"
                                    >
                                      Completar Recetario
                                    </Button>
                                    <Button
                                      variant="outline"
                                      className="flex-1 border-medical-gray-300 text-medical-gray-700 hover:bg-medical-gray-100 bg-transparent"
                                      onClick={() => {
                                        setCedulaInput("");
                                        setIsOpen(false);
                                      }}
                                    >
                                      Cancelar
                                    </Button>
                                  </div>
                                </div>
                              </DialogContent>
                            </Dialog>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports" className="space-y-6 animate-fade-in">
            <div className="space-y-6 animate-fade-in">
              <div className="flex justify-end">
                <Select value={selectedTipo} onValueChange={handleSelectChange}>
                  <SelectTrigger className="w-56 border-medical-blue text-medical-blue bg-white shadow-medical hover:shadow-medical-lg transition-all duration-300">
                    <SelectValue placeholder="Seleccionar tipo de paciente" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">Pacientes Generales</SelectItem>
                    <SelectItem value="ocupacional">
                      Pacientes Ocupacionales
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card className="border-medical-gray-200 shadow-medical bg-gradient-to-br from-white to-medical-blue-light/10 hover:shadow-medical-lg transition-all duration-300 transform hover:scale-105">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg text-medical-blue flex items-center space-x-2">
                      <TrendingUp className="w-5 h-5" />
                      <span>Consultas del Mes</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-medical-blue">
                      {statisticsByType?.consultasDelMes || 0}
                    </div>
                    <p className="text-sm text-medical-green-dark font-medium">
                      {(statisticsByType?.consultasGrowthPercentage
                        ?.porcentaje ?? 0) > 0
                        ? `+${statisticsByType?.consultasGrowthPercentage?.porcentaje}% crecimiento`
                        : "Sin crecimiento registrado"}
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-medical-gray-200 shadow-medical bg-gradient-to-br from-white to-medical-green-light/10 hover:shadow-medical-lg transition-all duration-300 transform hover:scale-105">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg text-medical-green-dark flex items-center space-x-2">
                      <FileText className="w-5 h-5" />
                      <span>Formularios Completados</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-medical-green-dark">
                      {statisticsByType?.formulariosCompletados || 0}
                    </div>
                    <p className="text-sm text-medical-gray-600 font-medium">
                      Este mes
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-medical-gray-200 shadow-medical bg-gradient-to-br from-white to-medical-celeste-light/10 hover:shadow-medical-lg transition-all duration-300 transform hover:scale-105">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg text-medical-blue flex items-center space-x-2">
                      <Users className="w-5 h-5" />
                      <span>Pacientes Activos</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-medical-blue">
                      {statisticsByType?.pacientesActivos?.toLocaleString() ||
                        0}
                    </div>
                    <p className="text-sm text-medical-gray-600 font-medium">
                      Total registrados
                    </p>
                  </CardContent>
                </Card>
              </div>

              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6 mt-8">
                <Card className="border-medical-gray-200 shadow-medical bg-white/90 backdrop-blur-md rounded-2xl hover:shadow-medical-lg transition-all duration-300 transform hover:scale-[1.02]">
                  <CardHeader className="pb-4 border-b border-medical-gray-100 bg-gradient-to-r from-medical-green-light/10 to-medical-blue-light/10 rounded-t-2xl">
                    <CardTitle className="text-lg text-medical-green-dark flex items-center gap-2">
                      <ListTodo className="w-5 h-5 text-medical-green-dark" />
                      Formularios Más Completados
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="pt-5 space-y-3">
                    {statisticsByType?.formulariosCompletadosFrecuentes
                      ?.length > 0 ? (
                      statisticsByType?.formulariosCompletadosFrecuentes.map(
                        (form, index) => (
                          <div
                            key={index}
                            className="flex justify-between items-center p-4 rounded-xl bg-gradient-to-br from-medical-gray-50 to-medical-green-light/10 border border-medical-gray-100 hover:shadow-medical transition-all duration-300 transform hover:scale-[1.02]"
                          >
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-medical-gray-800">
                                {form.formulario}
                              </span>
                            </div>
                            <div className="flex-shrink-0 px-4 py-1 rounded-full bg-gradient-to-r from-medical-green/70 to-medical-green/50 text-white text-sm font-medium shadow-medical">
                              {form.casos} {form.casos === 1 ? "caso" : "casos"}
                            </div>
                          </div>
                        ),
                      )
                    ) : (
                      <p className="text-medical-gray-500 text-sm italic text-center">
                        No hay formularios registrados.
                      </p>
                    )}
                  </CardContent>
                </Card>

                <Card className="border-medical-gray-200 shadow-medical bg-white/90 backdrop-blur-md rounded-2xl hover:shadow-medical-lg transition-all duration-300 transform hover:scale-[1.02]">
                  <CardHeader className="pb-3 border-b border-medical-gray-100 bg-gradient-to-r from-medical-blue-light/10 to-medical-celeste-light/10 rounded-t-2xl">
                    <CardTitle className="text-lg text-medical-blue flex items-center gap-2">
                      <ChartColumnBig className="w-5 h-5 text-medical-blue" />
                      Género de Pacientes
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="pt-6 h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={statisticsByType?.generosFrecuencia || []}
                        margin={{ top: 4, right: 20, left: 0, bottom: 10 }}
                        barCategoryGap="25%"
                      >
                        {/* Gradientes */}
                        <defs>
                          <linearGradient
                            id="colorMasculino"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#007bff"
                              stopOpacity={0.8}
                            />
                            <stop
                              offset="95%"
                              stopColor="#007bff"
                              stopOpacity={0.1}
                            />
                          </linearGradient>

                          <linearGradient
                            id="colorFemenino"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#00c2c7"
                              stopOpacity={0.8}
                            />
                            <stop
                              offset="95%"
                              stopColor="#00c2c7"
                              stopOpacity={0.1}
                            />
                          </linearGradient>

                          <linearGradient
                            id="colorOtro"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#8a8df8"
                              stopOpacity={0.8}
                            />
                            <stop
                              offset="95%"
                              stopColor="#8a8df8"
                              stopOpacity={0.1}
                            />
                          </linearGradient>
                        </defs>

                        <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                        <XAxis
                          dataKey="genero"
                          tick={{ fill: "#555", fontSize: 12 }}
                          tickLine={false}
                          axisLine={{ stroke: "#ccc" }}
                        />
                        <YAxis
                          allowDecimals={false}
                          tick={{ fill: "#555", fontSize: 12 }}
                          tickLine={false}
                          axisLine={{ stroke: "#ccc" }}
                        />
                        <Tooltip
                          formatter={(value) => [value as number, "Pacientes"]}
                          labelFormatter={(label) => `Género: ${label}`}
                          contentStyle={{
                            backgroundColor: "rgba(255,255,255,0.95)",
                            border: "1px solid #e0e0e0",
                            borderRadius: "10px",
                            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                          }}
                        />

                        {/* ❌ Se eliminó la leyenda */}
                        {/* <Legend verticalAlign="top" height={36} iconType="circle" /> */}

                        {/* Barras con color dinámico */}
                        <Bar
                          dataKey="casos"
                          name="Pacientes"
                          radius={[8, 8, 0, 0]}
                          animationDuration={900}
                        >
                          {statisticsByType?.generosFrecuencia?.map(
                            (entry, index) => {
                              let fillId = "colorOtro"; // color por defecto
                              const genero = (entry.genero || "").toLowerCase();

                              if (genero.includes("masc"))
                                fillId = "colorMasculino";
                              else if (genero.includes("fem"))
                                fillId = "colorFemenino";
                              else if (index % 2 === 0)
                                fillId = "colorMasculino";
                              else fillId = "colorFemenino";

                              return (
                                <Cell key={index} fill={`url(#${fillId})`} />
                              );
                            },
                          )}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card className="border-medical-gray-200 shadow-medical bg-white/90 backdrop-blur-md rounded-2xl hover:shadow-medical-lg transition-all duration-300 transform hover:scale-[1.02]">
                  <CardHeader className="pb-3 border-b border-medical-gray-100 bg-gradient-to-r from-medical-pink-light/10 to-medical-celeste-light/10 rounded-t-2xl">
                    <CardTitle className="text-lg text-medical-blue flex items-center gap-2">
                      <ChartPie className="w-5 h-5 text-medical-blue" />
                      Distribución por Edad
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="pt-4 h-[260px]">
                    {statisticsByType?.pacientesPorEdad?.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <defs>
                            {statisticsByType?.pacientesPorEdad?.map(
                              (_, index) => (
                                <linearGradient
                                  key={index}
                                  id={`gradient-${index}`}
                                  x1="0"
                                  y1="0"
                                  x2="1"
                                  y2="1"
                                >
                                  <stop
                                    offset="0%"
                                    stopColor={COLORS[index % COLORS.length]}
                                    stopOpacity={0.85}
                                  />
                                  <stop
                                    offset="100%"
                                    stopColor={COLORS[index % COLORS.length]}
                                    stopOpacity={0.25}
                                  />
                                </linearGradient>
                              ),
                            )}
                          </defs>

                          {/* PIE PRINCIPAL */}
                          <Pie
                            data={statisticsByType?.pacientesPorEdad}
                            dataKey="casos"
                            nameKey="edad"
                            cx="50%"
                            cy="48%"
                            innerRadius={55}
                            outerRadius={95}
                            paddingAngle={4}
                            cornerRadius={8}
                            minAngle={8}
                            label={false}
                            isAnimationActive={true}
                          >
                            {statisticsByType?.pacientesPorEdad?.map(
                              (entry, index) => (
                                <Cell
                                  key={index}
                                  fill={`url(#gradient-${index})`}
                                  stroke="#fff"
                                  strokeWidth={1.5}
                                />
                              ),
                            )}

                            {/* 🔹 Texto en el centro con total */}
                            <Label
                              position="center"
                              content={({ viewBox }) => {
                                if (
                                  !viewBox ||
                                  !("cx" in viewBox) ||
                                  !("cy" in viewBox)
                                )
                                  return null;
                                const total =
                                  statisticsByType?.pacientesPorEdad?.reduce(
                                    (acc, cur) => acc + cur.casos,
                                    0,
                                  );
                                const { cx, cy } = viewBox;
                                return (
                                  <g>
                                    <text
                                      x={cx}
                                      y={cy - 5}
                                      textAnchor="middle"
                                      className="fill-medical-blue"
                                      style={{
                                        fontSize: "18px",
                                        fontWeight: "700",
                                      }}
                                    >
                                      {total}
                                    </text>
                                    <text
                                      x={cx}
                                      y={cy + 15}
                                      textAnchor="middle"
                                      className="fill-medical-gray-500"
                                      style={{ fontSize: "12px" }}
                                    >
                                      Pacientes
                                    </text>
                                  </g>
                                );
                              }}
                            />
                          </Pie>

                          {/* 🔹 Tooltip con porcentaje */}
                          <Tooltip
                            formatter={(value, _name, context) => {
                              const total =
                                statisticsByType?.pacientesPorEdad?.reduce(
                                  (acc, cur) => acc + cur.casos,
                                  0,
                                );
                              const porcentaje = total
                                ? ((value / total) * 100).toFixed(1)
                                : 0;
                              return [`${value} (${porcentaje}%)`, "Pacientes"];
                            }}
                            labelFormatter={(label) => `Edad: ${label}`}
                            contentStyle={{
                              backgroundColor: "rgba(255,255,255,0.95)",
                              border: "1px solid #e0e0e0",
                              borderRadius: "10px",
                              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                              fontSize: "0.875rem",
                            }}
                          />

                          <Legend
                            verticalAlign="top"
                            height={36}
                            iconType="circle"
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <p className="text-medical-gray-500 text-sm italic text-center mt-4">
                        No hay datos de pacientes por edad.
                      </p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-center space-x-2 text-xs text-medical-gray-500 bg-medical-green-light/20 p-3 rounded-lg border border-medical-green/20">
              <div className="w-2 h-2 bg-medical-green rounded-full animate-pulse"></div>
              <span className="font-medium">
                Estadísticas actualizándose en tiempo real
              </span>
            </div>
          </TabsContent>

          <TabsContent value="profile" className="space-y-6 animate-fade-in">
            <Card className="border-medical-gray-200 shadow-medical-lg bg-white/95 backdrop-blur-sm">
              <CardHeader className="bg-gradient-to-r from-medical-blue-light/20 to-medical-celeste-light/20 border-b border-medical-gray-200">
                <CardTitle className="text-medical-blue">
                  Información Personal
                </CardTitle>
                <CardDescription className="text-medical-gray-600">
                  Visualice su información profesional (solo lectura - contacte
                  al administrador para cambios)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-medical-gray-700">
                      Nombres
                    </Label>
                    <Input
                      value={doctorProfile.nombres}
                      readOnly
                      className="bg-medical-gray-100 border-medical-gray-300"
                    />
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-medical-gray-700">
                      Cédula
                    </Label>
                    <Input
                      value={doctorProfile.cedula}
                      readOnly
                      className="bg-medical-gray-100 border-medical-gray-300 font-mono"
                    />
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-medical-gray-700">
                      Especialidad
                    </Label>
                    <Input
                      value={doctorProfile.especialidad}
                      readOnly
                      className="bg-medical-gray-100 border-medical-gray-300"
                    />
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-medical-gray-700">
                      Email
                    </Label>
                    <Input
                      value={doctorProfile.email}
                      readOnly
                      className="bg-medical-gray-100 border-medical-gray-300"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-medical-gray-200 shadow-medical bg-gradient-to-r from-medical-blue-light/10 to-medical-celeste-light/10">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 text-sm text-medical-gray-600">
                  <Shield className="w-4 h-4 text-medical-blue" />
                  <p className="font-medium">
                    Para realizar cambios en su información personal o
                    contraseña, contacte al administrador del sistema.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      {selectedConsultation && (
        <ConsultationFormModal consultation={selectedConsultation} />
      )}
      <ModalRegister
        handleSaveEdit={handleSaveEdit}
        formData={formData}
        setFormData={setFormData}
        setShowNewPatient={setShowNewPatient}
        showNewPatient={showNewPatient}
        isLoadingPatients={isLoadingPatients}
        handleCloseModal={handleCloseModal}
      />

      {/* 👇 AGREGAR ESTE MODAL NUEVO */}
      <Dialog
        open={deleteFormConfirmOpen}
        onOpenChange={setDeleteFormConfirmOpen}
      >
        <DialogContent className="bg-white border-0 shadow-medical-lg">
          <DialogHeader>
            <DialogTitle className="text-medical-red flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5" />
              <span>Confirmar Eliminación de Formulario</span>
            </DialogTitle>
            <DialogDescription className="text-medical-gray-600">
              ¿Está seguro que desea eliminar el formulario{" "}
              <span className="font-semibold text-medical-gray-800">
                {formToDelete?.formName}
              </span>
              ?
              <br />
              <div className="mt-3 p-3 bg-medical-blue-light/20 rounded-lg space-y-1">
                <p className="text-sm">
                  <span className="font-medium text-medical-blue">Código:</span>{" "}
                  {formToDelete?.formCode}
                </p>
                <p className="text-sm">
                  <span className="font-medium text-medical-blue">Fecha:</span>{" "}
                  {formToDelete?.completionDate &&
                    new Date(formToDelete.completionDate).toLocaleDateString(
                      "es-ES",
                    )}
                </p>
                <p className="text-sm">
                  <span className="font-medium text-medical-blue">Médico:</span>{" "}
                  {formToDelete?.doctorName}
                </p>
              </div>
              <span className="text-medical-red font-medium mt-3 block">
                ⚠️ Esta acción no se puede deshacer. El formulario será
                eliminado permanentemente.
              </span>
            </DialogDescription>
          </DialogHeader>
          <div className="flex space-x-2 pt-4">
            <Button
              onClick={handleDeleteForm}
              disabled={isLoadingHistory}
              className="flex-1 bg-medical-red hover:bg-medical-red-dark text-white shadow-medical"
            >
              {isLoadingHistory ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Eliminando...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Sí, Eliminar Formulario
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setDeleteFormConfirmOpen(false);
                setFormToDelete(null);
              }}
              disabled={isLoadingHistory}
              className="flex-1 border-medical-gray-300 text-medical-gray-700 hover:bg-medical-gray-100"
            >
              Cancelar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {isEditingForm && (
        <FullscreenLoadingOverlay message="Abriendo formulario…" />
      )}
      <Toaster richColors position="top-right" />
    </div>
  );
};

export default MedicinaGeneralDashboard;
