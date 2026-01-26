// components/MSP004DiagnosisRow.tsx
// VERSIÓN CON SOPORTE CIE-10 Y OIT BIDIRECCIONAL

"use client";

import React, { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useICD10 } from "@/src/presentation/hooks/useICD10";
import { useOIT } from "@/src/presentation/hooks/useOIT";
import { Loader2, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface MSP004DiagnosisRowProps {
  descripcion: string;
  tipoCodigo: string;
  codigo: string;
  condicion: string;
  onDescripcionChange: (value: string) => void;
  onTipoCodigoChange: (value: string) => void;
  onCodigoChange: (value: string) => void;
  onCondicionChange: (value: string) => void;
  placeholder?: string;
  bgColor?: string;
}

export const MSP004DiagnosisRow: React.FC<MSP004DiagnosisRowProps> = ({
  descripcion,
  tipoCodigo,
  codigo,
  condicion,
  onDescripcionChange,
  onTipoCodigoChange,
  onCodigoChange,
  onCondicionChange,
  placeholder = "Diagnóstico",
  bgColor = "bg-white",
}) => {
  // Estados de búsqueda
  const [nameSearchTerm, setNameSearchTerm] = useState("");
  const [codeSearchTerm, setCodeSearchTerm] = useState("");
  const [debouncedNameSearch, setDebouncedNameSearch] = useState("");
  const [debouncedCodeSearch, setDebouncedCodeSearch] = useState("");
  const [showNameResults, setShowNameResults] = useState(false);
  const [showCodeResults, setShowCodeResults] = useState(false);
  const [isValidMatch, setIsValidMatch] = useState(false);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const codeInputRef = useRef<HTMLInputElement>(null);

  // Hooks para CIE-10 y OIT
  const { codes: cieCodes, loading: cieLoading, searchCodes: searchCieCodes } = useICD10(false);
  const { codes: oitCodes, loading: oitLoading, searchCodes: searchOitCodes } = useOIT(false);

  const isCIE10 = tipoCodigo === "CIE10";
  const isOIT = tipoCodigo === "OIT";
  const hasActiveSystem = isCIE10 || isOIT;

  // Determinar qué códigos y loading usar
  const activeCodes = isCIE10 ? cieCodes : isOIT ? oitCodes : [];
  const activeLoading = isCIE10 ? cieLoading : isOIT ? oitLoading : false;

  // ===== DEBOUNCE =====
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedNameSearch(nameSearchTerm);
    }, 500);
    return () => clearTimeout(timer);
  }, [nameSearchTerm]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedCodeSearch(codeSearchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [codeSearchTerm]);

  // ===== BÚSQUEDA POR NOMBRE =====
  useEffect(() => {
    if (debouncedNameSearch.trim().length >= 2) {
      if (isCIE10) {
        searchCieCodes(debouncedNameSearch);
        setShowNameResults(true);
      } else if (isOIT) {
        searchOitCodes(debouncedNameSearch);
        setShowNameResults(true);
      }
    } else {
      setShowNameResults(false);
    }
  }, [debouncedNameSearch, searchCieCodes, searchOitCodes, isCIE10, isOIT]);

  // ===== BÚSQUEDA POR CÓDIGO =====
  useEffect(() => {
    if (debouncedCodeSearch.trim().length >= 1) {
      if (isCIE10) {
        searchCieCodes(debouncedCodeSearch);
        setShowCodeResults(true);
      } else if (isOIT) {
        searchOitCodes(debouncedCodeSearch);
        setShowCodeResults(true);
      }
    } else {
      setShowCodeResults(false);
    }
  }, [debouncedCodeSearch, searchCieCodes, searchOitCodes, isCIE10, isOIT]);

  // ===== VALIDACIÓN =====
  useEffect(() => {
    if (hasActiveSystem && codigo && descripcion) {
      let matchingCode;
      
      if (isCIE10) {
        matchingCode = cieCodes.find(
          (c) => c.icdCode === codigo && c.icdName === descripcion
        );
      } else if (isOIT) {
        matchingCode = oitCodes.find(
          (c) => c.oitCode === codigo && c.oitName === descripcion
        );
      }
      
      setIsValidMatch(!!matchingCode);
    } else {
      setIsValidMatch(false);
    }
  }, [codigo, descripcion, cieCodes, oitCodes, isCIE10, isOIT, hasActiveSystem]);

  // ===== HANDLERS =====
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNameSearchTerm(value);
    onDescripcionChange(value);
    
    if (value === "") {
      onCodigoChange("");
    }
  };

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase();
    setCodeSearchTerm(value);
    onCodigoChange(value);
    
    if (value === "") {
      onDescripcionChange("");
    }
  };

  const handleSelectFromNameSearch = (code: any) => {
    if (isCIE10) {
      onDescripcionChange(code.icdName);
      onCodigoChange(code.icdCode);
    } else if (isOIT) {
      onDescripcionChange(code.oitName);
      onCodigoChange(code.oitCode);
    }
    
    setNameSearchTerm("");
    setCodeSearchTerm("");
    setShowNameResults(false);
    
    setTimeout(() => setIsValidMatch(true), 100);
  };

  const handleSelectFromCodeSearch = (code: any) => {
    if (isCIE10) {
      onDescripcionChange(code.icdName);
      onCodigoChange(code.icdCode);
    } else if (isOIT) {
      onDescripcionChange(code.oitName);
      onCodigoChange(code.oitCode);
    }
    
    setNameSearchTerm("");
    setCodeSearchTerm("");
    setShowCodeResults(false);
    
    setTimeout(() => setIsValidMatch(true), 100);
  };

  const handleTipoCodigoChange = (value: string) => {
    onTipoCodigoChange(value);
    
    // Limpiar todo al cambiar tipo
    onDescripcionChange("");
    onCodigoChange("");
    setNameSearchTerm("");
    setCodeSearchTerm("");
    setShowNameResults(false);
    setShowCodeResults(false);
    setIsValidMatch(false);
  };

  // ===== CLICK OUTSIDE =====
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (
        !target.closest(".name-search-container") &&
        !target.closest(".code-search-container")
      ) {
        setShowNameResults(false);
        setShowCodeResults(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ===== LIMPIAR AL CAMBIAR SISTEMA =====
  useEffect(() => {
    if (!hasActiveSystem) {
      setShowNameResults(false);
      setShowCodeResults(false);
      setIsValidMatch(false);
    }
  }, [hasActiveSystem]);

  return (
    <tr className={cn("border-b", bgColor)}>
      {/* COLUMNA 1: DESCRIPCIÓN DEL DIAGNÓSTICO */}
      <td className="px-4 py-2 name-search-container relative">
        <div className="relative">
          <Input
            ref={nameInputRef}
            type="text"
            placeholder={placeholder}
            value={nameSearchTerm || descripcion}
            onChange={handleNameChange}
            onFocus={() => {
              if (hasActiveSystem && (nameSearchTerm || descripcion).length >= 2) {
                setShowNameResults(true);
              }
            }}
            disabled={!hasActiveSystem}
            className={cn(
              "border-medical-gray-300 pr-8",
              !hasActiveSystem && "bg-gray-100 cursor-not-allowed",
              hasActiveSystem && isValidMatch && descripcion && isCIE10 && "border-green-500",
              hasActiveSystem && isValidMatch && descripcion && isOIT && "border-blue-500"
            )}
          />
          {hasActiveSystem && (
            <div className="absolute right-2 top-1/2 -translate-y-1/2">
              {activeLoading && nameSearchTerm && (
                <Loader2 className={cn(
                  "w-4 h-4 animate-spin",
                  isCIE10 ? "text-green-500" : "text-blue-500"
                )} />
              )}
              {isValidMatch && descripcion && !nameSearchTerm && (
                <CheckCircle2 className={cn(
                  "w-4 h-4",
                  isCIE10 ? "text-green-500" : "text-blue-500"
                )} />
              )}
            </div>
          )}
          
          {/* DROPDOWN RESULTADOS NOMBRE */}
          {hasActiveSystem && showNameResults && !activeLoading && activeCodes.length > 0 && (
            <div className={cn(
              "absolute z-50 w-full mt-1 bg-white border rounded-md shadow-lg max-h-60 overflow-y-auto",
              isCIE10 ? "border-green-300" : "border-blue-300"
            )}>
              {activeCodes.slice(0, 10).map((code) => (
                <button
                  key={code.id}
                  type="button"
                  onClick={() => handleSelectFromNameSearch(code)}
                  className={cn(
                    "w-full text-left px-3 py-2 border-b border-gray-100 last:border-b-0 transition-colors",
                    isCIE10 ? "hover:bg-green-50" : "hover:bg-blue-50"
                  )}
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {isCIE10 ? code.icdName : code.oitName}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {code.setName}
                      </p>
                    </div>
                    <span className={cn(
                      "text-xs font-semibold px-2 py-0.5 rounded flex-shrink-0",
                      isCIE10 ? "text-green-600 bg-green-50" : "text-blue-600 bg-blue-50"
                    )}>
                      {isCIE10 ? code.icdCode : code.oitCode}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
          
          {hasActiveSystem && showNameResults && !activeLoading && activeCodes.length === 0 && nameSearchTerm.length >= 2 && (
            <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg p-3 text-center">
              <p className="text-sm text-gray-500">No se encontraron resultados</p>
            </div>
          )}
        </div>
      </td>

      {/* COLUMNA 2: TIPO DE CÓDIGO */}
      <td className="px-4 py-2">
        <Select value={tipoCodigo} onValueChange={handleTipoCodigoChange}>
          <SelectTrigger className="border-medical-gray-300">
            <SelectValue placeholder="Seleccionar" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="CIE10">CIE10</SelectItem>
            <SelectItem value="OIT">OIT</SelectItem>
          </SelectContent>
        </Select>
      </td>

      {/* COLUMNA 3: CÓDIGO */}
      <td className="px-4 py-2 code-search-container relative">
        <div className="relative">
          <Input
            ref={codeInputRef}
            type="text"
            placeholder="Código"
            value={codeSearchTerm || codigo}
            onChange={handleCodeChange}
            onFocus={() => {
              if (hasActiveSystem && (codeSearchTerm || codigo).length >= 1) {
                setShowCodeResults(true);
              }
            }}
            disabled={!hasActiveSystem}
            className={cn(
              "border-medical-gray-300 uppercase font-mono pr-8",
              !hasActiveSystem && "bg-gray-100 cursor-not-allowed",
              hasActiveSystem && isValidMatch && codigo && isCIE10 && "border-green-500",
              hasActiveSystem && isValidMatch && codigo && isOIT && "border-blue-500"
            )}
            maxLength={10}
          />
          {hasActiveSystem && (
            <div className="absolute right-2 top-1/2 -translate-y-1/2">
              {activeLoading && codeSearchTerm && (
                <Loader2 className={cn(
                  "w-4 h-4 animate-spin",
                  isCIE10 ? "text-green-500" : "text-blue-500"
                )} />
              )}
              {isValidMatch && codigo && !codeSearchTerm && (
                <CheckCircle2 className={cn(
                  "w-4 h-4",
                  isCIE10 ? "text-green-500" : "text-blue-500"
                )} />
              )}
            </div>
          )}
          
          {/* DROPDOWN RESULTADOS CÓDIGO */}
          {hasActiveSystem && showCodeResults && !activeLoading && activeCodes.length > 0 && (
            <div className={cn(
              "absolute z-50 w-96 right-0 mt-1 bg-white border rounded-md shadow-lg max-h-60 overflow-y-auto",
              isCIE10 ? "border-green-300" : "border-blue-300"
            )}>
              {activeCodes.slice(0, 15).map((code) => (
                <button
                  key={code.id}
                  type="button"
                  onClick={() => handleSelectFromCodeSearch(code)}
                  className={cn(
                    "w-full text-left px-3 py-2 border-b border-gray-100 last:border-b-0 transition-colors",
                    isCIE10 ? "hover:bg-green-50" : "hover:bg-blue-50"
                  )}
                >
                  <div className="flex items-start gap-2">
                    <span className={cn(
                      "text-sm font-bold px-2 py-0.5 rounded flex-shrink-0",
                      isCIE10 ? "text-green-600 bg-green-50" : "text-blue-600 bg-blue-50"
                    )}>
                      {isCIE10 ? code.icdCode : code.oitCode}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">
                        {isCIE10 ? code.icdName : code.oitName}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
          
          {hasActiveSystem && showCodeResults && !activeLoading && activeCodes.length === 0 && codeSearchTerm.length >= 1 && (
            <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg p-3 text-center">
              <p className="text-sm text-gray-500">No se encontró</p>
            </div>
          )}
        </div>
      </td>

      {/* COLUMNA 4: CONDICIÓN DEL DIAGNÓSTICO */}
      <td className="px-4 py-2">
        <Select value={condicion} onValueChange={onCondicionChange}>
          <SelectTrigger className="border-medical-gray-300">
            <SelectValue placeholder="Seleccionar" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="PRESUNTIVO">PRESUNTIVO</SelectItem>
            <SelectItem value="DEF. INICIAL">DEF. INICIAL</SelectItem>
            <SelectItem value="DEF. INICIAL C.L.">DEF. INICIAL C.L.</SelectItem>
            <SelectItem value="DEF. CONTROL">DEF. CONTROL</SelectItem>
          </SelectContent>
        </Select>
      </td>
    </tr>
  );
};