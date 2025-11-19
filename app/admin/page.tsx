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
  UserPlus
} from "lucide-react";
import Link from "next/link";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import {
  doctorRegisterSchema,
  doctorUpdateSchema,
} from "@/src/utils/validator/doctorSchema";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { ZodError } from "zod";
import { Alert } from "@/components/shared/Alert";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [newDoctorAdded, setNewDoctorAdded] = useState(false);
  const [medicoId, setMedicoId] = useState("");

  /*********************** HOOKS*********************************** */
  const { user, logout, isAuthenticated, isReady, isLoading, register } = useAuth();
  const { doctors, loading, loadDoctors, updateDoctor } = useDoctors();
  const {
    statistics,
    loading: statsLoading,
    error: statsError,
    loadStatistics,
    getRealTimeUpdates,
  } = useStatistics();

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

  // Cambia el filteredMedicos para que use búsqueda local
  const filteredMedicos = doctors.filter(
    (medico) =>
      medico.activo &&
      (medico.nombres.toLowerCase().includes(searchTerm.toLowerCase()) ||
        medico.apellidos.toLowerCase().includes(searchTerm.toLowerCase()) ||
        medico.cedula.includes(searchTerm) ||
        (medico.especialidad &&
          medico.especialidad.toLowerCase().includes(searchTerm.toLowerCase())))
  );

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
    const {ok, message} = await updateDoctor(editingDoctor.id, editFormData);
    if (ok) {
      toast.success("Actualización exitosa");
      setShowEditModal(false);
      setEditingDoctor(null);
    } else {
      toast.error(message);
    }
  };

  const handleDeleteDoctor = async () => {
    const success = await updateDoctor(medicoId, { activo: false });
    if (success) {
      setShowDeleteModal(false);
    } else {
      alert("Error al desactivar médico");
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
      setRegisterSuccess(
        message || "Médico registrado exitosamente"
      );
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
              <div className="w-12 h-12 bg-gradient-to-br from-medical-green-dark to-medical-green rounded-full flex items-center justify-center shadow-medical transform hover:scale-105 transition-transform duration-300">
                <div className="relative">
                  <Shield className="w-7 h-7 text-white" />
                  <Activity className="w-3 h-3 text-medical-blue absolute -top-1 -right-1 animate-pulse" />
                </div>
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
                className="border-medical-gray-300 text-medical-gray-700 hover:bg-medical-gray-100 hover:border-medical-blue transition-all duration-300 bg-transparent"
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

            <Card className="border-medical-gray-200 shadow-medical-lg bg-white/95 backdrop-blur-sm">
              <CardHeader className="bg-gradient-to-r from-medical-green-light/20 to-medical-blue-light/20 border-b border-medical-gray-200">
                <CardTitle className="text-medical-green-dark">
                  Especialidades Médicas
                </CardTitle>
                <CardDescription className="text-medical-gray-600">
                  Distribución de médicos y consultas por especialidad
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  {statistics?.especialidades?.map((especialidad, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-center p-4 bg-gradient-to-r from-medical-gray-50 to-medical-green-light/10 rounded-lg border border-medical-gray-200 hover:shadow-medical transition-all duration-300 transform hover:scale-[1.02]"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-3 h-3 bg-medical-green-dark rounded-full"></div>
                        <span className="font-medium text-medical-gray-800">
                          {especialidad.nombre}
                        </span>
                      </div>
                      <div className="flex items-center space-x-4">
                        <Badge className="bg-medical-green-dark text-white">
                          {especialidad.medicos} médico
                          {especialidad.medicos !== 1 ? "s" : ""}
                        </Badge>
                        {/* <Badge
                          variant="outline"
                          className="text-medical-blue border-medical-blue"
                        >
                          {especialidad.consultas} consultas
                        </Badge>*/}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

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
        Complete la información para registrar un nuevo médico en el sistema.
      </DialogDescription>
    </DialogHeader>

    <form onSubmit={handleRegister} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="register-cedula" className="text-medical-gray-700 font-medium">
            Cédula *
          </Label>
          <Input
            id="register-cedula"
            type="text"
            placeholder="1234567890"
            value={registerData.cedula}
            onChange={(e) => setRegisterData({ ...registerData, cedula: e.target.value })}
            maxLength={10}
            required
            className="border-medical-gray-300 focus:border-medical-green focus:ring-medical-green/20"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="register-especialidad" className="text-medical-gray-700 font-medium">
            Especialidad *
          </Label>
          <Select
            value={registerData.especialidad}
            onValueChange={(value) => setRegisterData({ ...registerData, especialidad: value })}
          >
            <SelectTrigger className="border-medical-gray-300 focus:border-medical-green focus:ring-medical-green/20">
              <SelectValue placeholder="Seleccionar especialidad" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Medicina General">Medicina General</SelectItem>
              <SelectItem value="Odontología">Odontología</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="register-nombres" className="text-medical-gray-700 font-medium">
            Nombres *
          </Label>
          <Input
            id="register-nombres"
            type="text"
            placeholder="Juan Carlos"
            value={registerData.nombres}
            onChange={(e) => setRegisterData({ ...registerData, nombres: e.target.value })}
            required
            className="border-medical-gray-300 focus:border-medical-green focus:ring-medical-green/20"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="register-apellidos" className="text-medical-gray-700 font-medium">
            Apellidos *
          </Label>
          <Input
            id="register-apellidos"
            type="text"
            placeholder="Pérez González"
            value={registerData.apellidos}
            onChange={(e) => setRegisterData({ ...registerData, apellidos: e.target.value })}
            required
            className="border-medical-gray-300 focus:border-medical-green focus:ring-medical-green/20"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="register-email" className="text-medical-gray-700 font-medium">
          Correo Electrónico *
        </Label>
        <Input
          id="register-email"
          type="email"
          placeholder="doctor@ejemplo.com"
          value={registerData.email}
          onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
          required
          className="border-medical-gray-300 focus:border-medical-green focus:ring-medical-green/20"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="register-telefono" className="text-medical-gray-700 font-medium">
          Teléfono
        </Label>
        <Input
          id="register-telefono"
          type="tel"
          placeholder="0999999999"
          value={registerData.telefono}
          onChange={(e) => setRegisterData({ ...registerData, telefono: e.target.value })}
          className="border-medical-gray-300 focus:border-medical-green focus:ring-medical-green/20"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="register-password" className="text-medical-gray-700 font-medium">
            Contraseña *
          </Label>
          <Input
            id="register-password"
            type="password"
            placeholder="••••••••"
            value={registerData.password}
            onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
            required
            minLength={6}
            className="border-medical-gray-300 focus:border-medical-green focus:ring-medical-green/20"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="register-confirm-password" className="text-medical-gray-700 font-medium">
            Confirmar Contraseña *
          </Label>
          <Input
            id="register-confirm-password"
            type="password"
            placeholder="••••••••"
            value={registerData.confirmPassword}
            onChange={(e) => setRegisterData({ ...registerData, confirmPassword: e.target.value })}
            required
            minLength={6}
            className="border-medical-gray-300 focus:border-medical-green focus:ring-medical-green/20"
          />
        </div>
      </div>

      {/* Mensajes de estado */}
      {registerError && (
        <div className="p-3 bg-medical-red-light/20 border border-medical-red/20 rounded-lg">
          <p className="text-medical-red text-sm font-medium">{registerError}</p>
        </div>
      )}

      {registerSuccess && (
        <div className="p-3 bg-medical-green-light/20 border border-medical-green/20 rounded-lg">
          <p className="text-medical-green-dark text-sm font-medium">{registerSuccess}</p>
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
