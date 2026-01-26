"use client";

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
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Users,
  FileText,
  BarChart3,
  User,
  Search,
  LogOut,
  Shield,
  Stethoscope,
  TrendingUp,
  Activity,
  Info,
  Edit,
  Trash2,
  Save,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/src/presentation/hooks/useAuth";
import { useDoctors } from "@/src/presentation/hooks/useDoctors";
import { useRouter } from "next/navigation";
import { useStatistics } from "@/src/presentation/hooks/useStatistics";
import { useAudit } from "@/src/presentation/hooks/useAudit";

import {
  doctorRegisterSchema,
  doctorUpdateSchema,
} from "@/src/utils/validator/doctorSchema";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { ZodError } from "zod";
import { Alert } from "@/components/shared/Alert";
import Image from "next/image";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [newDoctorAdded, setNewDoctorAdded] = useState(false);
  const [medicoId, setMedicoId] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");

  /*********************** HOOKS*********************************** */
  const { user, logout, isAuthenticated, isReady, isLoading, register } =
    useAuth();
  const { doctors, loading, loadDoctors, updateDoctor } = useDoctors();
  const {
    statistics,
    loading: statsLoading,
    error: statsError,
    loadStatistics,
    getRealTimeUpdates,
  } = useStatistics();

  const auditLogs = useAudit(activeTab === "overview", 4); // ✅ Solo 5 logs

  const router = useRouter();
  /********************************************************* */

  useEffect(() => {
    if (!isReady) return;
    if (!isAuthenticated) {
      router.push("/");
    }
  }, [isAuthenticated, isReady, router]);

  useEffect(() => {
    if (activeTab === "doctors" && doctors.length === 0) {
      loadDoctors();
    }

    if (activeTab === "overview" && !statistics) {
      loadStatistics();
    }
  }, [activeTab, doctors.length, statistics, newDoctorAdded]);

  useEffect(() => {
    loadDoctors();
  }, [newDoctorAdded]);

  const adminProfile = user
    ? {
        nombres: `${user.nombres} ${user.apellidos}`,
        cedula: user.cedula,
        email: user.email,
        rol: user.tipo === "admin" ? "Administrador del Sistema" : "Usuario",
      }
    : {
        nombres: "",
        cedula: "",
        email: "",
        rol: "",
      };

  const [editingDoctor, setEditingDoctor] = useState<{
    id: string;
    nombres: string;
    apellidos: string;
    cedula: string;
    especialidad: string;
    email: string;
    telefono: string;
  } | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editFormData, setEditFormData] = useState({
    nombres: "",
    apellidos: "",
    especialidad: "",
    email: "",
    telefono: "",
  });

  const [registerError, setRegisterError] = useState("");
  const [registerSuccess, setRegisterSuccess] = useState("");
  const [registerData, setRegisterData] = useState({
    cedula: "",
    nombres: "",
    apellidos: "",
    especialidad: "",
    email: "",
    telefono: "",
    password: "",
    confirmPassword: "",
  });

  // Actualizar estadísticas en tiempo real
  useEffect(() => {
    if (!statistics) return;

    const interval = setInterval(() => {
      getRealTimeUpdates();
    }, 100000);

    return () => clearInterval(interval);
  }, [getRealTimeUpdates, statistics]);

  // Cambia el filteredMedicos para que use búsqueda local y filtro de estado
  const filteredMedicos = doctors.filter((medico) => {
    // Filtro por búsqueda de texto
    const matchesSearch =
      medico.nombres.toLowerCase().includes(searchTerm.toLowerCase()) ||
      medico.apellidos.toLowerCase().includes(searchTerm.toLowerCase()) ||
      medico.cedula.includes(searchTerm) ||
      (medico.especialidad &&
        medico.especialidad.toLowerCase().includes(searchTerm.toLowerCase()));

    // Filtro por estado activo/inactivo
    const matchesStatus =
      statusFilter === "all"
        ? true
        : statusFilter === "active"
        ? medico.activo
        : !medico.activo; // inactive

    return matchesSearch && matchesStatus;
  });

  // Reemplaza las funciones handleSaveEdit y handleDeleteDoctor:
  const handleSaveEdit = async () => {
    if (!editingDoctor?.id) {
      alert("ID del médico no válido");
      return;
    }
    try {
      doctorUpdateSchema.parse(editFormData);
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
    const { ok, message } = await updateDoctor(editingDoctor.id, editFormData);
    if (ok) {
      toast.success("Actualización exitosa");
      setShowEditModal(false);
      setEditingDoctor(null);
    } else {
      toast.error(message);
    }
  };

  const handleDeleteDoctor = async () => {
    const { ok, message } = await updateDoctor(medicoId, { activo: false });
    if (ok) {
      toast.success("Médico desactivado exitosamente");
      setShowDeleteModal(false);
    } else {
      toast.error(message || "Error al desactivar médico");
    }
  };

  const handleToggleActivo = async (
    medicoId: string,
    currentStatus: boolean
  ) => {
    const newStatus = !currentStatus;
    const { ok, message } = await updateDoctor(medicoId, { activo: newStatus });

    if (ok) {
      toast.success(
        newStatus
          ? "Médico activado exitosamente"
          : "Médico desactivado exitosamente"
      );
    } else {
      toast.error(message || "Error al cambiar el estado del médico");
    }
  };
  const handleEditDoctor = (medico: any) => {
    setEditingDoctor(medico);
    setEditFormData({
      nombres: medico.nombres,
      apellidos: medico.apellidos,
      especialidad: medico.especialidad,
      email: medico.email,
      telefono: medico.telefono,
    });
    setShowEditModal(true);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError("");
    setRegisterSuccess("");
    const { ok, message, error } = await register(registerData);
    if (!ok) {
      setRegisterError(error || "");
    } else {
      setRegisterSuccess(message || "Médico registrado exitosamente");
      toast.success(registerSuccess);
      setRegisterData({
        cedula: "",
        nombres: "",
        apellidos: "",
        especialidad: "",
        email: "",
        telefono: "",
        password: "",
        confirmPassword: "",
      });
      setNewDoctorAdded(!newDoctorAdded);
      setShowCreateModal(false);
    }
  };

  if (loading || statsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-medical-gray-50 via-white to-medical-blue-light/20 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-medical-green-dark rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <p className="text-medical-gray-600">
            Cargando panel administrativo...
          </p>
        </div>
      </div>
    );
  }

  if (statsError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-medical-gray-50 via-white to-medical-blue-light/20 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-medical-red rounded-full flex items-center justify-center mx-auto mb-4">
            <Info className="w-8 h-8 text-white" />
          </div>
          <p className="text-medical-gray-600">Error: {statsError}</p>
          <Button onClick={loadStatistics} className="mt-4">
            Reintentar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-medical-gray-50 via-white to-medical-blue-light/20">
      {/* Header */}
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
                <h1 className="text-2xl font-bold bg-gradient-to-r from-medical-green-dark to-medical-green bg-clip-text text-transparent">
                  Panel Administrativo
                </h1>
                <p className="text-sm text-medical-gray-600 font-medium">
                  {adminProfile.nombres} - {adminProfile.rol}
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

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-6"
        >
          <TabsList className="grid w-full grid-cols-3 bg-white/80 backdrop-blur-sm border border-medical-gray-200 shadow-medical">
            <TabsTrigger
              value="overview"
              className="flex items-center space-x-2 data-[state=active]:bg-medical-green-dark data-[state=active]:text-white transition-all duration-300"
            >
              <BarChart3 className="w-4 h-4" />
              <span>Dashboard</span>
            </TabsTrigger>
            <TabsTrigger
              value="doctors"
              className="flex items-center space-x-2 data-[state=active]:bg-medical-green-dark data-[state=active]:text-white transition-all duration-300"
            >
              <Stethoscope className="w-4 h-4" />
              <span>Médicos</span>
            </TabsTrigger>
            <TabsTrigger
              value="profile"
              className="flex items-center space-x-2 data-[state=active]:bg-medical-green-dark data-[state=active]:text-white transition-all duration-300"
            >
              <User className="w-4 h-4" />
              <span>Mi Perfil</span>
            </TabsTrigger>
          </TabsList>

          {/* Resumen Tab */}
          <TabsContent value="overview" className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="border-medical-gray-200 shadow-medical bg-gradient-to-br from-white to-medical-green-light/10 hover:shadow-medical-lg transition-all duration-300 transform hover:scale-105">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg text-medical-green-dark flex items-center space-x-2">
                    <Stethoscope className="w-5 h-5" />
                    <span>Médicos Activos</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-medical-green-dark">
                    {statistics?.medicosActivos || 0}
                  </div>
                  <p className="text-sm text-medical-gray-600 font-medium">
                    Total registrados
                  </p>
                </CardContent>
              </Card>

              <Card className="border-medical-gray-200 shadow-medical bg-gradient-to-br from-white to-medical-blue-light/10 hover:shadow-medical-lg transition-all duration-300 transform hover:scale-105">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg text-medical-blue flex items-center space-x-2">
                    <Users className="w-5 h-5" />
                    <span>Total Pacientes</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-medical-blue">
                    {statistics?.totalPacientes || 0}
                  </div>
                  <p className="text-sm text-medical-green-dark font-medium">
                    +{(statistics?.crecimientoPacientes ?? 0).toFixed(1)}% vs
                    mes anterior
                  </p>
                </CardContent>
              </Card>

              <Card className="border-medical-gray-200 shadow-medical bg-gradient-to-br from-white to-medical-celeste-light/10 hover:shadow-medical-lg transition-all duration-300 transform hover:scale-105">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg text-medical-blue flex items-center space-x-2">
                    <TrendingUp className="w-5 h-5" />
                    <span>Consultas del Mes</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-medical-blue">
                    {statistics?.consultasDelMes || 0}
                  </div>
                  <p className="text-sm text-medical-gray-600 font-medium">
                    Este mes
                  </p>
                </CardContent>
              </Card>

              <Card className="border-medical-gray-200 shadow-medical bg-gradient-to-br from-white to-medical-orange-light/10 hover:shadow-medical-lg transition-all duration-300 transform hover:scale-105">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg text-medical-orange flex items-center space-x-2">
                    <FileText className="w-5 h-5" />
                    <span>Formularios MSP</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-medical-orange">
                    {statistics?.formulariosCompletados || 0}
                  </div>
                  <p className="text-sm text-medical-gray-600 font-medium">
                    Completados
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Grid de 2 columnas: Especialidades y Actividades */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Especialidades Médicas - IZQUIERDA */}
              <Card className="border-medical-gray-200 shadow-medical-lg bg-white/95 backdrop-blur-sm">
                <CardHeader className="bg-gradient-to-r from-medical-green-light/20 to-medical-blue-light/20 border-b border-medical-gray-200">
                  <div>
                    <CardTitle className="text-medical-green-dark flex items-center space-x-2">
                      <Activity className="w-5 h-5" />
                      <span>Especialidades Médicas</span>
                    </CardTitle>
                    <CardDescription className="text-medical-gray-600">
                      Distribución de médicos por especialidad
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    {statistics?.especialidades?.map((especialidad, index) => (
                      <div
                        key={index}
                        className="flex justify-between items-center p-3 bg-gradient-to-r from-medical-gray-50 to-medical-green-light/10 rounded-lg border border-medical-gray-200 hover:shadow-medical transition-all duration-300 transform hover:scale-[1.02]"
                        style={{ animationDelay: `${index * 100}ms` }}
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-3 h-3 bg-medical-green-dark rounded-full"></div>
                          <span className="font-medium text-medical-gray-800 text-sm">
                            {especialidad.nombre}
                          </span>
                        </div>
                        <Badge className="bg-medical-green-dark text-white text-xs">
                          {especialidad.medicos} médico
                          {especialidad.medicos !== 1 ? "s" : ""}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Actividades Recientes - DERECHA */}
              <Card className="border-medical-gray-200 shadow-medical-lg bg-white/95 backdrop-blur-sm">
                <CardHeader className="bg-gradient-to-r from-medical-blue-light/20 to-medical-green-light/20 border-b border-medical-gray-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-medical-blue flex items-center space-x-2">
                        <Activity className="w-5 h-5" />
                        <span>Actividades Recientes</span>
                      </CardTitle>
                      <CardDescription className="text-medical-gray-600">
                        Registro de acciones en el sistema
                      </CardDescription>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => auditLogs.refresh()}
                      disabled={auditLogs.loading}
                      className="border-medical-blue text-medical-blue hover:bg-medical-blue hover:text-white"
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                        />
                      </svg>
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="pt-6">
                  {auditLogs.loading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-medical-blue"></div>
                      <span className="ml-3 text-medical-gray-600">
                        Cargando...
                      </span>
                    </div>
                  ) : auditLogs.error ? (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                      <p className="font-medium text-sm">
                        Error al cargar actividades
                      </p>
                      <p className="text-xs mt-1">{auditLogs.error}</p>
                    </div>
                  ) : auditLogs.logs.length === 0 ? (
                    <div className="text-center py-8 text-medical-gray-500">
                      <Activity className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p className="text-sm">No hay actividades registradas</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {auditLogs.logs.map((log, index) => {
                        const getActionStyle = () => {
                          const action = log.action.toLowerCase();
                          if (
                            action.includes("creación") ||
                            action.includes("crear")
                          ) {
                            return {
                              icon: (
                                <UserPlus className="w-4 h-4 text-green-600" />
                              ),
                              bgColor: "bg-green-100",
                              badgeColor: "bg-green-600",
                              type: "Creación",
                            };
                          }
                          if (
                            action.includes("actualización") ||
                            action.includes("modificación")
                          ) {
                            return {
                              icon: <Edit className="w-4 h-4 text-blue-600" />,
                              bgColor: "bg-blue-100",
                              badgeColor: "bg-blue-600",
                              type: "Actualización",
                            };
                          }
                          if (action.includes("eliminación")) {
                            return {
                              icon: <Trash2 className="w-4 h-4 text-red-600" />,
                              bgColor: "bg-red-100",
                              badgeColor: "bg-red-600",
                              type: "Eliminación",
                            };
                          }
                          return {
                            icon: (
                              <Activity className="w-4 h-4 text-gray-600" />
                            ),
                            bgColor: "bg-gray-100",
                            badgeColor: "bg-gray-600",
                            type: "Acción",
                          };
                        };

                        const style = getActionStyle();

                        return (
                          <div
                            key={log.id || index}
                            className="flex items-start space-x-3 p-3 rounded-lg border border-medical-gray-200 hover:shadow-md transition-all duration-300 bg-gradient-to-r from-white to-medical-gray-50"
                          >
                            <div
                              className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${style.bgColor}`}
                            >
                              {style.icon}
                            </div>

                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-medium text-medical-gray-800">
                                <span className="font-bold">
                                  {log.userDisplayName}
                                </span>{" "}
                                <Badge className="bg-medical-blue/10 text-medical-blue border-0 text-[10px] px-1.5 py-0">
                                  {log.roleDisplay}
                                </Badge>
                              </p>
                              <p className="text-xs text-medical-gray-600 mt-0.5">
                                {log.action}
                              </p>
                              <div className="flex items-center space-x-2 mt-1 text-[10px] text-medical-gray-500">
                                <span>📅 {log.formattedDate}</span>
                                <span>🕒 {log.formattedTime}</span>
                              </div>
                            </div>

                            <Badge
                              className={`${style.badgeColor} text-white text-[10px] px-2 py-0.5`}
                            >
                              {style.type}
                            </Badge>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
            <div className="mt-4 flex items-center justify-center space-x-2 text-xs text-medical-gray-500 bg-medical-green-light/20 p-3 rounded-lg border border-medical-green/20">
              <div className="w-2 h-2 bg-medical-green rounded-full animate-pulse"></div>
              <span className="font-medium">
                Estadísticas actualizándose automáticamente
              </span>
            </div>
          </TabsContent>

          {/* Médicos Tab */}
          <TabsContent value="doctors" className="space-y-6 animate-fade-in">
            <Card className="border-medical-gray-200 shadow-medical-lg bg-white/95 backdrop-blur-sm">
              <CardHeader className="bg-gradient-to-r from-medical-green-light/20 to-medical-blue-light/20 border-b border-medical-gray-200">
                <CardTitle className="text-medical-green-dark">
                  Gestión de Médicos
                </CardTitle>
                <CardDescription className="text-medical-gray-600">
                  Visualice y gestione los médicos registrados en el sistema
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                {/* Alerta informativa */}
                {/* <div className="mb-6 p-4 bg-medical-blue-light/10 border border-medical-blue/20 rounded-lg">
                  <div className="flex items-start space-x-3">
                    <Info className="w-5 h-5 text-medical-blue mt-0.5" />
                    <div>
                      <h4 className="font-medium text-medical-blue mb-1">
                        Registro de Médicos
                      </h4>
                      <p className="text-sm text-medical-gray-700">
                        Los médicos ahora se registran directamente desde la
                        página de login. Los nuevos registros aparecerán
                        automáticamente en esta lista.
                      </p>
                    </div>
                  </div>
                </div> */}

                <div className="flex items-center space-x-2 mb-6">
                  <Search className="w-4 h-4 text-medical-gray-400" />
                  <Input
                    placeholder="Buscar por nombre, cédula o especialidad..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1 border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20 transition-all duration-300"
                  />
                  <Button
                    onClick={() => setShowCreateModal(true)}
                    className="bg-medical-green-dark hover:bg-medical-green text-white shadow-success transform hover:scale-105 transition-all duration-300"
                  >
                    <UserPlus className="w-4 h-4 mr-2" />
                    Nuevo Médico
                  </Button>
                </div>

                {/* Filtros de Estado - Diseño Moderno */}
                <div className="bg-gradient-to-r from-medical-gray-50 to-white rounded-xl p-4 mb-6 border border-medical-gray-200 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-medical-blue/10">
                        <svg
                          className="w-5 h-5 text-medical-blue"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                          />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-medical-gray-800">
                          Filtrar médicos
                        </h3>
                        <p className="text-xs text-medical-gray-500">
                          Selecciona el estado que deseas visualizar
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center bg-white rounded-lg p-1 shadow-sm border border-medical-gray-200">
                      <button
                        onClick={() => setStatusFilter("all")}
                        className={`
                          relative px-4 py-2 rounded-md text-sm font-medium transition-all duration-200
                          ${
                            statusFilter === "all"
                              ? "bg-gradient-to-r from-medical-blue to-medical-blue-dark text-white shadow-md"
                              : "text-medical-gray-600 hover:text-medical-gray-800 hover:bg-medical-gray-50"
                          }
                        `}
                      >
                        <span className="flex items-center space-x-2">
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                            />
                          </svg>
                          <span>Todos</span>
                          <span
                            className={`
                            inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs font-semibold
                            ${
                              statusFilter === "all"
                                ? "bg-white/25 text-white"
                                : "bg-medical-gray-100 text-medical-gray-600"
                            }
                          `}
                          >
                            {doctors.length}
                          </span>
                        </span>
                      </button>

                      <button
                        onClick={() => setStatusFilter("active")}
                        className={`
                          relative px-4 py-2 rounded-md text-sm font-medium transition-all duration-200
                          ${
                            statusFilter === "active"
                              ? "bg-gradient-to-r from-medical-green to-medical-green-dark text-white shadow-md"
                              : "text-medical-gray-600 hover:text-medical-gray-800 hover:bg-medical-gray-50"
                          }
                        `}
                      >
                        <span className="flex items-center space-x-2">
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                          <span>Activos</span>
                          <span
                            className={`
                            inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs font-semibold
                            ${
                              statusFilter === "active"
                                ? "bg-white/25 text-white"
                                : "bg-medical-gray-100 text-medical-gray-600"
                            }
                          `}
                          >
                            {doctors.filter((d) => d.activo).length}
                          </span>
                        </span>
                      </button>

                      <button
                        onClick={() => setStatusFilter("inactive")}
                        className={`
                          relative px-4 py-2 rounded-md text-sm font-medium transition-all duration-200
                          ${
                            statusFilter === "inactive"
                              ? "bg-gradient-to-r from-medical-gray-600 to-medical-gray-700 text-white shadow-md"
                              : "text-medical-gray-600 hover:text-medical-gray-800 hover:bg-medical-gray-50"
                          }
                        `}
                      >
                        <span className="flex items-center space-x-2">
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
                            />
                          </svg>
                          <span>Inactivos</span>
                          <span
                            className={`
                            inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs font-semibold
                            ${
                              statusFilter === "inactive"
                                ? "bg-white/25 text-white"
                                : "bg-medical-gray-100 text-medical-gray-600"
                            }
                          `}
                          >
                            {doctors.filter((d) => !d.activo).length}
                          </span>
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-medical-gray-200 overflow-hidden">
                  <Table>
                    <TableHeader className="bg-medical-gray-50">
                      <TableRow>
                        <TableHead className="font-semibold text-medical-gray-700">
                          Médico
                        </TableHead>
                        <TableHead className="font-semibold text-medical-gray-700">
                          Especialidad
                        </TableHead>
                        <TableHead className="font-semibold text-medical-gray-700">
                          Contacto
                        </TableHead>
                        <TableHead className="font-semibold text-medical-gray-700">
                          Estado
                        </TableHead>
                        <TableHead className="font-semibold text-medical-gray-700">
                          Acciones
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredMedicos.map((medico, index) => (
                        <TableRow
                          key={medico.id}
                          className="hover:bg-medical-gray-50 transition-colors duration-200"
                          style={{ animationDelay: `${index * 100}ms` }}
                        >
                          <TableCell>
                            <div className="flex items-center space-x-3">
                              <Avatar className="w-10 h-10 border-2 border-medical-green/20">
                                <AvatarFallback className="bg-gradient-to-br from-medical-green-light to-medical-green text-medical-green-dark font-semibold">
                                  {medico.nombres.charAt(0)}
                                  {medico.apellidos.charAt(0)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium text-medical-gray-800">
                                  {medico.nombres} {medico.apellidos}
                                </p>
                                <p className="text-sm text-medical-gray-600 font-mono">
                                  {medico.cedula}
                                </p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge
                              className={
                                medico.especialidad === "Medicina General"
                                  ? "bg-medical-blue text-white"
                                  : medico.especialidad === "Odontología"
                                  ? "bg-medical-celeste text-white"
                                  : "bg-medical-green text-white"
                              }
                            >
                              {medico.especialidad}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <p className="text-sm text-medical-gray-800">
                                {medico.email}
                              </p>
                              <p className="text-sm text-medical-gray-600">
                                {medico.telefono}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <Switch
                                checked={medico.activo}
                                onCheckedChange={() =>
                                  handleToggleActivo(medico.id, medico.activo)
                                }
                                className="data-[state=checked]:bg-medical-green"
                              />
                              <span
                                className={`text-sm font-medium ${
                                  medico.activo
                                    ? "text-medical-green"
                                    : "text-medical-gray-500"
                                }`}
                              >
                                {medico.activo ? "Activo" : "Inactivo"}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleEditDoctor(medico)}
                                className="border-medical-blue text-medical-blue hover:bg-medical-blue hover:text-white transition-all duration-300 bg-transparent"
                              >
                                <Edit className="w-4 h-4 mr-1" />
                                Editar
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setMedicoId(medico.id);
                                  setShowDeleteModal(true);
                                }}
                                className="border-medical-red text-medical-red hover:bg-medical-red hover:text-white transition-all duration-300 bg-transparent"
                              >
                                <Trash2 className="w-4 h-4 mr-1" />
                                Eliminar
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {filteredMedicos.length === 0 && (
                  <div className="text-center py-8 text-medical-gray-500">
                    <Stethoscope className="w-16 h-16 mx-auto mb-4 text-medical-gray-300" />
                    <h3 className="text-lg font-medium mb-2 text-medical-gray-700">
                      No se encontraron médicos
                    </h3>
                    <p className="text-sm text-medical-gray-600">
                      {searchTerm
                        ? "Intente con otros términos de búsqueda"
                        : "Los médicos registrados aparecerán aquí"}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Mi Perfil Tab */}
          <TabsContent value="profile" className="space-y-6 animate-fade-in">
            <Card className="border-medical-gray-200 shadow-medical-lg bg-white/95 backdrop-blur-sm">
              <CardHeader className="bg-gradient-to-r from-medical-green-light/20 to-medical-blue-light/20 border-b border-medical-gray-200">
                <CardTitle className="text-medical-green-dark">
                  Información Personal
                </CardTitle>
                <CardDescription className="text-medical-gray-600">
                  Información del administrador del sistema (solo lectura)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-medical-gray-700">
                      Nombres
                    </label>
                    <Input
                      value={adminProfile.nombres}
                      readOnly
                      className="bg-medical-gray-100 border-medical-gray-300 mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-medical-gray-700">
                      Cédula
                    </label>
                    <Input
                      value={adminProfile.cedula}
                      readOnly
                      className="bg-medical-gray-100 border-medical-gray-300 font-mono mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-medical-gray-700">
                      Email
                    </label>
                    <Input
                      value={adminProfile.email}
                      readOnly
                      className="bg-medical-gray-100 border-medical-gray-300 mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-medical-gray-700">
                      Rol
                    </label>
                    <Input
                      value={adminProfile.rol}
                      readOnly
                      className="bg-medical-gray-100 border-medical-gray-300 mt-1"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-medical-gray-200 shadow-medical bg-gradient-to-r from-medical-green-light/10 to-medical-blue-light/10">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 text-sm text-medical-gray-600">
                  <Shield className="w-4 h-4 text-medical-green-dark" />
                  <p className="font-medium">
                    Como administrador, tiene acceso completo al sistema para
                    supervisar y gestionar todas las operaciones.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Modal de Edición de Médico */}
        <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
          <DialogContent className="max-w-2xl bg-white border-0 shadow-medical-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center space-x-2 text-medical-green-dark">
                <Edit className="w-5 h-5" />
                <span>Editar Información del Médico</span>
              </DialogTitle>
              <DialogDescription className="text-medical-gray-600">
                Modifique la información del médico. La cédula no puede ser
                modificada.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="p-3 bg-medical-gray-100 rounded-lg border">
                <Label className="text-sm font-medium text-medical-gray-700">
                  Cédula (No editable)
                </Label>
                <p className="text-medical-gray-800 font-mono">
                  {editingDoctor?.cedula}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label
                    htmlFor="edit-nombres"
                    className="text-medical-gray-700 font-medium"
                  >
                    Nombres *
                  </Label>
                  <Input
                    id="edit-nombres"
                    type="text"
                    value={editFormData.nombres}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        nombres: e.target.value,
                      })
                    }
                    className="border-medical-gray-300 focus:border-medical-green focus:ring-medical-green/20"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="edit-apellidos"
                    className="text-medical-gray-700 font-medium"
                  >
                    Apellidos *
                  </Label>
                  <Input
                    id="edit-apellidos"
                    type="text"
                    value={editFormData.apellidos}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        apellidos: e.target.value,
                      })
                    }
                    className="border-medical-gray-300 focus:border-medical-green focus:ring-medical-green/20"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="edit-especialidad"
                    className="text-medical-gray-700 font-medium"
                  >
                    Especialidad *
                  </Label>
                  <Select
                    value={editFormData.especialidad}
                    onValueChange={(value) =>
                      setEditFormData({ ...editFormData, especialidad: value })
                    }
                  >
                    <SelectTrigger className="border-medical-gray-300 focus:border-medical-green focus:ring-medical-green/20">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Medicina General">
                        Medicina General
                      </SelectItem>
                      <SelectItem value="Odontología">Odontología</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="edit-email"
                    className="text-medical-gray-700 font-medium"
                  >
                    Email *
                  </Label>
                  <Input
                    id="edit-email"
                    type="email"
                    value={editFormData.email}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        email: e.target.value,
                      })
                    }
                    className="border-medical-gray-300 focus:border-medical-green focus:ring-medical-green/20"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label
                    htmlFor="edit-telefono"
                    className="text-medical-gray-700 font-medium"
                  >
                    Teléfono
                  </Label>
                  <Input
                    id="edit-telefono"
                    type="tel"
                    value={editFormData.telefono}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        telefono: e.target.value,
                      })
                    }
                    className="border-medical-gray-300 focus:border-medical-green focus:ring-medical-green/20"
                  />
                </div>
              </div>
            </div>

            <div className="flex space-x-2 pt-4">
              <Button
                onClick={handleSaveEdit}
                className="flex-1 bg-medical-green-dark hover:bg-medical-green text-white shadow-success"
              >
                <Save className="w-4 h-4 mr-2" />
                Guardar Cambios
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowEditModal(false)}
                className="flex-1 border-medical-gray-300 text-medical-gray-700 hover:bg-medical-gray-100"
              >
                Cancelar
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
          <DialogContent className="max-w-2xl bg-white border-0 shadow-medical-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center space-x-2 text-medical-green-dark">
                <UserPlus className="w-5 h-5" />
                <span>Registrar Nuevo Médico</span>
              </DialogTitle>
              <DialogDescription className="text-medical-gray-600">
                Complete la información para registrar un nuevo médico en el
                sistema.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label
                    htmlFor="register-cedula"
                    className="text-medical-gray-700 font-medium"
                  >
                    Cédula *
                  </Label>
                  <Input
                    id="register-cedula"
                    type="text"
                    placeholder="1234567890"
                    value={registerData.cedula}
                    onChange={(e) =>
                      setRegisterData({
                        ...registerData,
                        cedula: e.target.value,
                      })
                    }
                    maxLength={10}
                    required
                    className="border-medical-gray-300 focus:border-medical-green focus:ring-medical-green/20"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="register-especialidad"
                    className="text-medical-gray-700 font-medium"
                  >
                    Especialidad *
                  </Label>
                  <Select
                    value={registerData.especialidad}
                    onValueChange={(value) =>
                      setRegisterData({ ...registerData, especialidad: value })
                    }
                  >
                    <SelectTrigger className="border-medical-gray-300 focus:border-medical-green focus:ring-medical-green/20">
                      <SelectValue placeholder="Seleccionar especialidad" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Medicina General">
                        Medicina General
                      </SelectItem>
                      <SelectItem value="Odontología">Odontología</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label
                    htmlFor="register-nombres"
                    className="text-medical-gray-700 font-medium"
                  >
                    Nombres *
                  </Label>
                  <Input
                    id="register-nombres"
                    type="text"
                    placeholder="Juan Carlos"
                    value={registerData.nombres}
                    onChange={(e) =>
                      setRegisterData({
                        ...registerData,
                        nombres: e.target.value,
                      })
                    }
                    required
                    className="border-medical-gray-300 focus:border-medical-green focus:ring-medical-green/20"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="register-apellidos"
                    className="text-medical-gray-700 font-medium"
                  >
                    Apellidos *
                  </Label>
                  <Input
                    id="register-apellidos"
                    type="text"
                    placeholder="Pérez González"
                    value={registerData.apellidos}
                    onChange={(e) =>
                      setRegisterData({
                        ...registerData,
                        apellidos: e.target.value,
                      })
                    }
                    required
                    className="border-medical-gray-300 focus:border-medical-green focus:ring-medical-green/20"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="register-email"
                  className="text-medical-gray-700 font-medium"
                >
                  Correo Electrónico *
                </Label>
                <Input
                  id="register-email"
                  type="email"
                  placeholder="doctor@ejemplo.com"
                  value={registerData.email}
                  onChange={(e) =>
                    setRegisterData({ ...registerData, email: e.target.value })
                  }
                  required
                  className="border-medical-gray-300 focus:border-medical-green focus:ring-medical-green/20"
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="register-telefono"
                  className="text-medical-gray-700 font-medium"
                >
                  Teléfono
                </Label>
                <Input
                  id="register-telefono"
                  type="tel"
                  placeholder="0999999999"
                  value={registerData.telefono}
                  onChange={(e) =>
                    setRegisterData({
                      ...registerData,
                      telefono: e.target.value,
                    })
                  }
                  className="border-medical-gray-300 focus:border-medical-green focus:ring-medical-green/20"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label
                    htmlFor="register-password"
                    className="text-medical-gray-700 font-medium"
                  >
                    Contraseña *
                  </Label>
                  <Input
                    id="register-password"
                    type="password"
                    placeholder="••••••••"
                    value={registerData.password}
                    onChange={(e) =>
                      setRegisterData({
                        ...registerData,
                        password: e.target.value,
                      })
                    }
                    required
                    minLength={6}
                    className="border-medical-gray-300 focus:border-medical-green focus:ring-medical-green/20"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="register-confirm-password"
                    className="text-medical-gray-700 font-medium"
                  >
                    Confirmar Contraseña *
                  </Label>
                  <Input
                    id="register-confirm-password"
                    type="password"
                    placeholder="••••••••"
                    value={registerData.confirmPassword}
                    onChange={(e) =>
                      setRegisterData({
                        ...registerData,
                        confirmPassword: e.target.value,
                      })
                    }
                    required
                    minLength={6}
                    className="border-medical-gray-300 focus:border-medical-green focus:ring-medical-green/20"
                  />
                </div>
              </div>

              {/* Mensajes de estado */}
              {registerError && (
                <div className="p-3 bg-medical-red-light/20 border border-medical-red/20 rounded-lg">
                  <p className="text-medical-red text-sm font-medium">
                    {registerError}
                  </p>
                </div>
              )}

              {registerSuccess && (
                <div className="p-3 bg-medical-green-light/20 border border-medical-green/20 rounded-lg">
                  <p className="text-medical-green-dark text-sm font-medium">
                    {registerSuccess}
                  </p>
                </div>
              )}

              {/* Botones */}
              <div className="flex space-x-2 pt-4">
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 bg-medical-green-dark hover:bg-medical-green text-white shadow-success"
                >
                  {isLoading ? (
                    <div className="flex items-center space-x-2">
                      <Activity className="w-4 h-4 animate-spin" />
                      <span>Registrando...</span>
                    </div>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4 mr-2" />
                      Registrar Médico
                    </>
                  )}
                </Button>

                <Button
                  variant="outline"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 border-medical-gray-300 text-medical-gray-700 hover:bg-medical-gray-100"
                >
                  Cancelar
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <Toaster richColors position="top-right" />
      <Alert
        open={showDeleteModal}
        setOpen={setShowDeleteModal}
        title="Eliminar Médico"
        description="¿Está seguro de que desea eliminar este médico?"
        action={handleDeleteDoctor}
        actionLabel="Eliminar"
        actionClassName="bg-medical-red hover:bg-medical-red-dark text-white"
        cancelLabel="Cancelar"
        cancelClassName="bg-medical-gray-300 hover:bg-medical-gray-400 text-white"
      />
    </div>
  );
}
