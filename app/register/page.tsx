"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, UserPlus, Heart, Activity } from "lucide-react"
import Link from "next/link"

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    cedula: "",
    nombres: "",
    apellidos: "",
    genero: "",
    fecha_nacimiento: "",
    direccion: "",
    email: "",
    password: "",
    confirmPassword: "",
  })
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    setSuccess("")

    // Validaciones
    if (!/^\d{10}$/.test(formData.cedula)) {
      setError("La cédula debe tener 10 dígitos")
      setLoading(false)
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Las contraseñas no coinciden")
      setLoading(false)
      return
    }

    if (formData.password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres")
      setLoading(false)
      return
    }

    try {
      // Simular registro
      await new Promise((resolve) => setTimeout(resolve, 1500))
      setSuccess("Registro exitoso. Ahora puede iniciar sesión.")

      // Limpiar formulario
      setFormData({
        cedula: "",
        nombres: "",
        apellidos: "",
        genero: "",
        fecha_nacimiento: "",
        direccion: "",
        email: "",
        password: "",
        confirmPassword: "",
      })
    } catch (err) {
      setError("Error al registrar usuario")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-medical-blue-light via-white to-medical-celeste-light flex items-center justify-center p-4 relative overflow-hidden">
      {/* Elementos decorativos de fondo */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-medical-blue/5 rounded-full animate-pulse-soft"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-medical-green/5 rounded-full animate-pulse-soft delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-medical-celeste/3 rounded-full animate-bounce-soft"></div>
      </div>

      <Card className="w-full max-w-2xl relative z-10 shadow-medical-lg border-0 bg-white/95 backdrop-blur-sm animate-fade-in">
        <CardHeader>
          <div className="flex items-center space-x-2 mb-4">
            <Link href="/">
              <Button
                variant="ghost"
                size="sm"
                className="text-medical-gray-600 hover:text-medical-blue hover:bg-medical-blue-light/20 transition-all duration-300"
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div className="w-12 h-12 bg-gradient-to-br from-medical-blue to-medical-blue-dark rounded-full flex items-center justify-center shadow-medical transform hover:scale-105 transition-transform duration-300">
              <div className="relative">
                <UserPlus className="w-6 h-6 text-white" />
                <Heart className="w-3 h-3 text-medical-green absolute -top-1 -right-1 animate-pulse" />
              </div>
            </div>
          </div>
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-medical-blue to-medical-blue-dark bg-clip-text text-transparent">
            Registro de Paciente
          </CardTitle>
          <CardDescription className="text-medical-gray-600 text-lg">
            Complete el formulario para crear su cuenta
          </CardDescription>

          {/* Indicador de sistema activo */}
          <div className="flex items-center justify-center space-x-4 mt-4 text-sm">
            <div className="flex items-center space-x-1 text-medical-green-dark">
              <div className="w-2 h-2 bg-medical-green rounded-full animate-pulse"></div>
              <span>Sistema Activo</span>
            </div>
            <div className="flex items-center space-x-1 text-medical-blue">
              <Activity className="w-3 h-3" />
              <span>Registro Seguro</span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="cedula" className="text-medical-gray-700 font-medium">
                  Cédula *
                </Label>
                <Input
                  id="cedula"
                  type="text"
                  placeholder="1234567890"
                  value={formData.cedula}
                  onChange={(e) => setFormData({ ...formData, cedula: e.target.value })}
                  maxLength={10}
                  required
                  className="border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20 transition-all duration-300"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="genero" className="text-medical-gray-700 font-medium">
                  Género *
                </Label>
                <Select value={formData.genero} onValueChange={(value) => setFormData({ ...formData, genero: value })}>
                  <SelectTrigger className="border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20 transition-all duration-300">
                    <SelectValue placeholder="Seleccionar género" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Masculino">Masculino</SelectItem>
                    <SelectItem value="Femenino">Femenino</SelectItem>
                    <SelectItem value="Otro">Otro</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="nombres" className="text-medical-gray-700 font-medium">
                  Nombres *
                </Label>
                <Input
                  id="nombres"
                  type="text"
                  placeholder="Juan Carlos"
                  value={formData.nombres}
                  onChange={(e) => setFormData({ ...formData, nombres: e.target.value })}
                  required
                  className="border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20 transition-all duration-300"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="apellidos" className="text-medical-gray-700 font-medium">
                  Apellidos *
                </Label>
                <Input
                  id="apellidos"
                  type="text"
                  placeholder="Pérez González"
                  value={formData.apellidos}
                  onChange={(e) => setFormData({ ...formData, apellidos: e.target.value })}
                  required
                  className="border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20 transition-all duration-300"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="fecha_nacimiento" className="text-medical-gray-700 font-medium">
                  Fecha de Nacimiento *
                </Label>
                <Input
                  id="fecha_nacimiento"
                  type="date"
                  value={formData.fecha_nacimiento}
                  onChange={(e) => setFormData({ ...formData, fecha_nacimiento: e.target.value })}
                  required
                  className="border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20 transition-all duration-300"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-medical-gray-700 font-medium">
                  Correo Electrónico
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="correo@ejemplo.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20 transition-all duration-300"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="direccion" className="text-medical-gray-700 font-medium">
                Dirección
              </Label>
              <Input
                id="direccion"
                type="text"
                placeholder="Av. Principal 123, Quito"
                value={formData.direccion}
                onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                className="border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20 transition-all duration-300"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="password" className="text-medical-gray-700 font-medium">
                  Contraseña *
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                  className="border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20 transition-all duration-300"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-medical-gray-700 font-medium">
                  Confirmar Contraseña *
                </Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  required
                  className="border-medical-gray-300 focus:border-medical-blue focus:ring-medical-blue/20 transition-all duration-300"
                />
              </div>
            </div>

            {error && (
              <Alert
                variant="destructive"
                className="bg-medical-red-light border-medical-red text-medical-red animate-fade-in"
              >
                <AlertDescription className="font-medium">{error}</AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert className="bg-medical-green-light border-medical-green text-medical-green-dark animate-fade-in">
                <AlertDescription className="font-medium">{success}</AlertDescription>
              </Alert>
            )}

            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-medical-green-dark to-medical-green hover:from-medical-green hover:to-medical-green-dark text-white font-semibold py-3 rounded-lg shadow-success hover:shadow-medical-lg transform hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Registrando...</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <UserPlus className="w-4 h-4" />
                  <span>Registrar Cuenta</span>
                </div>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-medical-gray-600">
              ¿Ya tienes cuenta?{" "}
              <Link
                href="/"
                className="text-medical-blue hover:text-medical-blue-dark underline font-medium transition-colors duration-300"
              >
                Iniciar sesión
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
