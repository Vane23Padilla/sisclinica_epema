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
    } from "lucide-react";
    import { Patient } from "@/src/domain/entities/Patient";
    import { Loader2 } from "lucide-react";
    export default function ModalAlerts({
    isLoading,
    handleCloseModalAlert,
    selectedPatient,
    }: {
    isLoading: boolean;
    handleCloseModalAlert: () => void;
    selectedPatient: Patient | null;
    }) {


    function getRandomHexColor(): string {
        const letters = "0123456789ABCDEF";
        let color = "#";
        for (let i = 0; i < 6; i++) {
            color += letters[Math.floor(Math.random() * 16)];
        }
        return color;
    }

const groupedAlerts = (selectedPatient?.alertas ?? []).reduce(
  (acc: Record<string, any[]>, alert) => {
    const date = alert?.created_at?.split("T")[0]; // solo día, sin hora
    if (!acc[date]) acc[date] = [];
    acc[date].push(alert);
    return acc;
  },
  {}
);


// Generar un color por cada grupo de fecha
const alertColors = Object.keys(groupedAlerts).reduce((acc: Record<string, string>, date) => {
  acc[date] = getRandomHexColor();
  return acc;
}, {});

    return (
        <DialogContent
        className={`max-w-4xl max-h-[80vh] overflow-y-auto bg-white border-0 shadow-medical-lg transition-opacity duration-300 ${
            isLoading ? "opacity-0" : "opacity-100"
        }`}
        onInteractOutside={handleCloseModalAlert}
        onEscapeKeyDown={handleCloseModalAlert}
        >
        <DialogHeader>
            <DialogTitle className="flex items-center space-x-2 text-medical-blue">
            <User className="w-5 h-5" />
            <span>
               Paciente - {selectedPatient?.nombres}{" "}
                {selectedPatient?.apellidos}
            </span>
            </DialogTitle>
            <DialogDescription className="text-medical-gray-600">
            Cédula: <span className="font-mono">{selectedPatient?.cedula}</span> |
            Edad: {selectedPatient?.edad} años | Género: {selectedPatient?.genero}
            </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
            <Card className="border-medical-gray-200 shadow-medical">
            <CardHeader className="bg-gradient-to-r from-medical-blue-light/20 to-medical-celeste-light/20">
                <CardTitle className="text-lg text-medical-blue">
                Alertas Medicas
                </CardTitle>
             
            </CardHeader>
            <CardContent className="pt-6">
                {isLoading ? (
                <div className="text-center py-8">
                    <div className="w-8 h-8 border-4 border-medical-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-medical-gray-600">
                    Cargando alertas del paciente...
                    </p>
                </div>
                ) : selectedPatient?.alertas &&
                selectedPatient?.alertas.length > 0 ? (
<div className="space-y-4">
  {Object.keys(groupedAlerts).map((date) => {
    const color = alertColors[date];

    const dateObj = new Date(date);
    const options: Intl.DateTimeFormatOptions = {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    };
    let formattedDate = dateObj.toLocaleDateString("es-ES", options); 

    formattedDate = formattedDate.replace(/^(\w)|(\s\w{1})/g, (match, p1, p2, offset) => {
      if (p1 && offset === 0) return p1.toUpperCase();
      if (p2) {
        const word = match.trim();
        return word.toLowerCase() === "de" || word.toLowerCase() === "del" ? " " + word.toLowerCase() : " " + word.charAt(0).toUpperCase();
      }
      return match;
    });

    return (
      <div key={date}>
        <p className="text-medical-gray-500 font-medium mb-4">{formattedDate}</p>
        {groupedAlerts[date].map((alert, index) => (
          <Card
            key={alert.id || `${date}-${index}`}
            className="border-l-4 bg-gradient-to-r hover:shadow-medical transition-all duration-300 mb-2"
            style={{
              borderColor: color,
              background: `linear-gradient(to right, ${color}1A, transparent)`,
            }}
          >
            <CardContent className="p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <Bell className="w-5 h-5" style={{ color }} />
                    <h3 className="font-medium text-lg text-medical-gray-800">
                      {alert.descripcion}
                    </h3>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  })}
</div>




                ) : (
                <div className="text-center py-8 text-medical-gray-500">
                    <div className="w-16 h-16 bg-medical-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileText className="w-8 h-8 text-medical-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium mb-2 text-medical-gray-700">
                    No hay alertas medicas
                    </h3>
                    <p className="text-sm mb-4 text-medical-gray-600">
                    Este paciente aún no tiene alertas medicas
                    </p>
                </div>
                )}
            </CardContent>
            </Card>
        </div>
        </DialogContent>
    );
    }
