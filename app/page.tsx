"use client";

import type React from "react";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Stethoscope,
  UserPlus,
  LogIn,
  Shield,
  Heart,
  Activity,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/src/presentation/hooks/useAuth";
import { Mail, Lock } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import Image from "next/image";

export default function LoginPage() {
  const router = useRouter();
  const { login, register, isLoading, sendCode, resetPassword } = useAuth();
  const [activeTab, setActiveTab] = useState("login");
  const [openRecovery, setOpenRecovery] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [openRecoveryPassword, setOpenRecoveryPassword] = useState(false);
  const [recoveryPassword, setRecoveryPassword] = useState("");
  const [recoveryPasswordAgain, setRecoveryPasswordAgain] = useState("");
  const [openRecoveryCode, setOpenRecoveryCode] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState("");

  // Login form state
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  // Register form state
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

  const [loginError, setLoginError] = useState("");
  const [registerError, setRegisterError] = useState("");
  const [registerSuccess, setRegisterSuccess] = useState("");

  // ✅ AUTO-LIMPIAR ERROR DE LOGIN DESPUÉS DE 7 SEGUNDOS
  useEffect(() => {
    if (loginError) {
      const timer = setTimeout(() => {
        setLoginError("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [loginError]);

  // ✅ AUTO-LIMPIAR ERROR DE REGISTRO DESPUÉS DE 7 SEGUNDOS
  useEffect(() => {
    if (registerError) {
      const timer = setTimeout(() => {
        setRegisterError("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [registerError]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const { ok, redirectUrl, error } = await login(loginData);
    if (!ok) {
      setLoginError(error || "");
    }
    if (ok && redirectUrl) {
      router.push(redirectUrl);
    }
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
        message || "Médico registrado exitosamente. Ahora puede iniciar sesión."
      );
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

      setTimeout(() => {
        setActiveTab("login");
        setRegisterSuccess("");
      }, 2000);
    }
  };

  const handleSendCode = async () => {
    const response = await sendCode(recoveryEmail);
    if (response.ok) {
      toast.success("Código enviado correctamente.", { duration: 5000 });
    } else {
      toast.error(response.error || "Error al enviar el código.", { duration: 5000 });
    }
  };

  const handleResetPassword = async () => {
    const response = await resetPassword(
      recoveryEmail,
      recoveryCode,
      recoveryPassword
    );

    if (response.ok) {
      toast.success("Contraseña reestablecida con éxito.", { duration: 5000 });
    } else {
      toast.error(response.error || "Error al reestablecer contraseña", { duration: 5000 });
    }

    setRecoveryEmail("");
    setRecoveryPassword("");
    setRecoveryPasswordAgain("");
    setRecoveryCode("");
    setOpenRecoveryCode(false);
  };

  const handleContinue = () => {
    if (recoveryPassword !== recoveryPasswordAgain) {
      toast.error("Las contraseñas no coinciden.", { duration: 5000 });
      return;
    }

    if (recoveryPassword.length < 8) {
      toast.error("La contraseña debe tener al menos 8 caracteres.", { duration: 5000 });
      return;
    }

    if (!/[A-Z]/.test(recoveryPassword)) {
      toast.error("La contraseña debe contener al menos una letra mayúscula.", { duration: 5000 });
      return;
    }

    if (!/[a-z]/.test(recoveryPassword)) {
      toast.error("La contraseña debe contener al menos una letra minúscula.", { duration: 5000 });
      return;
    }

    if (!/[0-9]/.test(recoveryPassword)) {
      toast.error("La contraseña debe contener al menos un número.", { duration: 5000 });
      return;
    }

    if (!/[!@#$%^&*(),.?":{}|<>]/.test(recoveryPassword)) {
      toast.error("La contraseña debe contener al menos un carácter especial.", { duration: 5000 });
      return;
    }

    handleSendCode();
    setOpenRecoveryPassword(false);
    setOpenRecoveryCode(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-medical-gray-50 via-white to-medical-blue-light/20 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header con icono del sistema */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mx-auto mb-4">
            <Image
              src="/epema.png"
              alt="Logo EPEMA"
              width={160}
              height={160}
              className="object-contain"
              priority
            />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-medical-blue to-medical-celeste bg-clip-text text-transparent">
            Sistema Clínico EP-EMA
          </h1>
          <p className="text-medical-gray-600 mt-2">Gestión Médica Integral</p>
        </div>

        <Card className="border-medical-gray-200 shadow-medical-lg bg-white/95 backdrop-blur-sm">
          <CardHeader className="text-center pb-4">
            <div className="flex items-center justify-center space-x-2 mb-2">
              <Shield className="w-5 h-5 text-medical-blue" />
              <CardTitle className="text-medical-blue">
                Acceso al Sistema
              </CardTitle>
            </div>
            <CardDescription className="text-medical-gray-600">
              Ingrese sus credenciales.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="space-y-4"
            >
              {/* Login Tab */}
              <TabsContent value="login" className="space-y-4">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label
                      htmlFor="login-email"
                      className="text-medical-gray-700 font-medium"
                    >
                      Email
                    </Label>
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="doctor@ejemplo.com"
                      value={loginData.email}
                      onChange={(e) =>
                        setLoginData({ ...loginData, email: e.target.value })
                      }
                      required
                      className="border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="login-password"
                      className="text-medical-gray-700 font-medium"
                    >
                      Contraseña
                    </Label>
                    <Input
                      id="login-password"
                      type="password"
                      placeholder="••••••••"
                      value={loginData.password}
                      onChange={(e) =>
                        setLoginData({ ...loginData, password: e.target.value })
                      }
                      required
                      className="border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20"
                    />
                  </div>

                  {loginError && (
                    <div className="p-3 bg-medical-red-light/20 border border-medical-red/20 rounded-lg">
                      <p className="text-medical-red text-sm font-medium">
                        {loginError}
                      </p>
                    </div>
                  )}

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-medical-blue hover:bg-medical-blue-dark text-white shadow-medical transform hover:scale-105 transition-all duration-300"
                  >
                    {isLoading ? (
                      <div className="flex items-center space-x-2">
                        <Activity className="w-4 h-4 animate-spin" />
                        <span>Iniciando sesión...</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2">
                        <LogIn className="w-4 h-4" />
                        <span>Iniciar Sesión</span>
                      </div>
                    )}
                  </Button>
                  <CardDescription className="text-medical-gray-600 text-center">
                    ¿Has olvidado la contraseña?{" "}
                    <span
                      onClick={() => setOpenRecovery(true)}
                      className="text-medical-blue font-semibold cursor-pointer"
                    >
                      Reestablecer
                    </span>
                  </CardDescription>
                </form>
              </TabsContent>

              {/* Register Tab */}
              <TabsContent value="register" className="space-y-4">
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
                          setRegisterData({
                            ...registerData,
                            especialidad: value,
                          })
                        }
                      >
                        <SelectTrigger className="border-medical-gray-300 focus:border-medical-green focus:ring-medical-green/20">
                          <SelectValue placeholder="Seleccionar especialidad" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Medicina General">
                            Medicina General
                          </SelectItem>
                          <SelectItem value="Odontología">
                            Odontología
                          </SelectItem>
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
                        setRegisterData({
                          ...registerData,
                          email: e.target.value,
                        })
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

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-medical-green-dark hover:bg-medical-green text-white shadow-success transform hover:scale-105 transition-all duration-300"
                  >
                    {isLoading ? (
                      <div className="flex items-center space-x-2">
                        <Activity className="w-4 h-4 animate-spin" />
                        <span>Registrando médico...</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2">
                        <UserPlus className="w-4 h-4" />
                        <span>Registrar Médico</span>
                      </div>
                    )}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <div className="text-center mt-6">
          <p className="text-xs text-medical-gray-500">
            Sistema Clínico EP-EMA v1.0 - Gestión Médica Integral
          </p>
        </div>
      </div>

      <Dialog
        open={openRecovery}
        onOpenChange={(isOpen: boolean | ((prevState: boolean) => boolean)) => {
          if (!isOpen) {
            setRecoveryEmail("");
          }
          setOpenRecovery(isOpen);
        }}
      >
        <DialogContent className="max-w-md bg-white/95 backdrop-blur-sm border-medical-gray-200 shadow-medical-lg p-8">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="text-medical-blue text-lg font-semibold">
                Reestablecer Contraseña
              </DialogTitle>
            </div>
            <DialogDescription className="text-medical-gray-600">
              Ingresa tu correo electrónico para recibir el enlace de
              recuperación.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-2 space-y-2">
            <Label
              htmlFor="recovery-email"
              className="text-medical-gray-700 font-medium"
            >
              Correo Electrónico
            </Label>
            <div className="relative w-full">
              {/* <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-medical-blue" /> */}
              <Input
                id="recovery-email"
                type="email"
                placeholder="doctor@ejemplo.com"
                autoComplete="off"
                value={recoveryEmail}
                onChange={(e) => setRecoveryEmail(e.target.value)}
                className="border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20"
              />
            </div>
          </div>

          <DialogFooter className="mt-6 flex justify-center space-x-3">
            <Button
              onClick={() => {
                if (
                  !recoveryEmail.includes("@") ||
                  !recoveryEmail.includes(".")
                ) {
                  toast.error("Por favor ingresa un correo válido.", { duration: 5000 });
                  return;
                }

                setOpenRecovery(false);
                setOpenRecoveryPassword(true);
              }}
              className="w-full bg-medical-blue hover:bg-medical-blue-dark text-white shadow-medical transform hover:scale-105 transition-all duration-300"
            >
              Continuar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={openRecoveryPassword}
        onOpenChange={(isOpen: boolean | ((prevState: boolean) => boolean)) => {
          if (!isOpen) {
            setRecoveryEmail("");
            setRecoveryPassword("");
            setRecoveryPasswordAgain("");
          }
          setOpenRecoveryPassword(isOpen);
        }}
      >
        <DialogContent className="max-w-md bg-white/95 backdrop-blur-sm border-medical-gray-200 shadow-medical-lg p-8">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="text-medical-blue text-lg font-semibold">
                Ingrese Contraseña
              </DialogTitle>
            </div>
            <DialogDescription className="text-medical-gray-600">
              Ingresa tu nueva contraseña.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-2 space-y-2">
            <Label
              htmlFor="recovery-email"
              className="text-medical-gray-700 font-medium"
            >
              Contraseña
            </Label>
            <div className="relative w-full">
              {/* <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-medical-blue" /> */}
              <Input
                id="recovery-email"
                type="password"
                placeholder="••••••••"
                autoComplete="off"
                value={recoveryPassword}
                onChange={(e) => setRecoveryPassword(e.target.value)}
                className="border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="recovery-email"
              className="text-medical-gray-700 font-medium"
            >
              Repetir Contraseña
            </Label>
            <div className="relative w-full">
              {/* <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-medical-blue" /> */}
              <Input
                id="recovery-email"
                type="password"
                placeholder="••••••••"
                autoComplete="off"
                value={recoveryPasswordAgain}
                onChange={(e) => setRecoveryPasswordAgain(e.target.value)}
                className="border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20"
              />
            </div>
          </div>

          <DialogFooter className="mt-6 flex justify-center space-x-3">
            <Button
              onClick={() => handleContinue()}
              className="w-full bg-medical-blue hover:bg-medical-blue-dark text-white shadow-medical transform hover:scale-105 transition-all duration-300"
            >
              Continuar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={openRecoveryCode}
        onOpenChange={(isOpen: boolean | ((prevState: boolean) => boolean)) => {
          if (!isOpen) {
            setRecoveryEmail("");
            setRecoveryPassword("");
            setRecoveryPasswordAgain("");
            setRecoveryCode("");
          }
          setOpenRecoveryCode(isOpen);
        }}
      >
        <DialogContent className="max-w-md bg-white/95 backdrop-blur-sm border-medical-gray-200 shadow-medical-lg p-8">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="text-medical-blue text-lg font-semibold">
                Verificación de Código
              </DialogTitle>
            </div>
            <DialogDescription className="text-medical-gray-600">
              Ingresa el código de 6 dígitos enviado a tu correo electrónico.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-2">
            <Label
              htmlFor="recovery-code"
              className="text-medical-gray-700 font-medium"
            >
              Código de Verificación
            </Label>
            <div className="relative w-full mt-2">
              <Input
                id="recovery-code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="••••••"
                autoComplete="off"
                value={recoveryCode}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "");
                  setRecoveryCode(value);
                }}
                className="text-center tracking-widest text-lg font-semibold border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20"
              />
            </div>
          </div>

          <DialogFooter className="mt-6 flex justify-center space-x-3">
            <Button
              onClick={() => {
                handleResetPassword();
              }}
              className="w-full bg-medical-blue hover:bg-medical-blue-dark text-white shadow-medical transform hover:scale-105 transition-all duration-300"
            >
              Continuar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Toaster richColors position="top-right" />
    </div>
  );
}