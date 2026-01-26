// components/ICD10DiagnosisField.tsx

"use client";

import { useState, useEffect, useRef } from "react";
import { useICD10 } from "@/src/presentation/hooks/useICD10";
import { Input } from "@/components/ui/input";
import { Loader2, CheckCircle2, Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface ICD10DiagnosisFieldProps {
  // Valores actuales
  diagnosisValue: string;
  codeValue: string;

  // Callbacks de cambio
  onDiagnosisChange: (value: string) => void;
  onCodeChange: (value: string) => void;

  // Props de estilo/UI
  diagnosisPlaceholder?: string;
  codePlaceholder?: string;
  disabled?: boolean;
}

/**
 * Componente de campo de diagnóstico CIE-10 con sincronización bidireccional
 * 
 * Características:
 * - Búsqueda en tiempo real al escribir en diagnóstico o código
 * - Sincronización automática: cuando seleccionas uno, el otro se completa
 * - Debounce de 500ms en búsqueda de diagnóstico
 * - Debounce de 300ms en búsqueda de código (más rápido)
 * - Validación visual con check verde cuando coinciden
 * - Dropdown con resultados
 * 
 * @example
 * <ICD10DiagnosisField
 *   diagnosisValue={data.dxPresuntivo1}
 *   codeValue={data.ciePresuntivo1}
 *   onDiagnosisChange={(val) => setData({...data, dxPresuntivo1: val})}
 *   onCodeChange={(val) => setData({...data, ciePresuntivo1: val})}
 *   diagnosisPlaceholder="1. Diagnóstico"
 * />
 */
export function ICD10DiagnosisField({
  diagnosisValue,
  codeValue,
  onDiagnosisChange,
  onCodeChange,
  diagnosisPlaceholder = "Diagnóstico",
  codePlaceholder = "CIE-10",
  disabled = false,
}: ICD10DiagnosisFieldProps) {
  // Estados locales para búsqueda
  const [nameSearchTerm, setNameSearchTerm] = useState("");
  const [codeSearchTerm, setCodeSearchTerm] = useState("");
  const [debouncedNameSearch, setDebouncedNameSearch] = useState("");
  const [debouncedCodeSearch, setDebouncedCodeSearch] = useState("");
  const [showNameResults, setShowNameResults] = useState(false);
  const [showCodeResults, setShowCodeResults] = useState(false);
  const [isValidMatch, setIsValidMatch] = useState(false);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const codeInputRef = useRef<HTMLInputElement>(null);

  const { codes, loading, searchCodes } = useICD10(false);

  // Debounce para búsqueda de nombre (500ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedNameSearch(nameSearchTerm);
    }, 500);
    return () => clearTimeout(timer);
  }, [nameSearchTerm]);

  // Debounce para búsqueda de código (300ms - más rápido)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedCodeSearch(codeSearchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [codeSearchTerm]);

  // Ejecutar búsqueda cuando cambie el término debounced de nombre
  useEffect(() => {
    if (debouncedNameSearch.trim().length >= 2) {
      searchCodes(debouncedNameSearch);
      setShowNameResults(true);
    } else {
      setShowNameResults(false);
    }
  }, [debouncedNameSearch, searchCodes]);

  // Ejecutar búsqueda cuando cambie el término debounced de código
  useEffect(() => {
    if (debouncedCodeSearch.trim().length >= 1) {
      searchCodes(debouncedCodeSearch);
      setShowCodeResults(true);
    } else {
      setShowCodeResults(false);
    }
  }, [debouncedCodeSearch, searchCodes]);

  // Validar si el código y nombre coinciden
  useEffect(() => {
    if (codeValue && diagnosisValue) {
      const matchingCode = codes.find(
        (c) => c.icdCode === codeValue && c.icdName === diagnosisValue
      );
      setIsValidMatch(!!matchingCode);
    } else {
      setIsValidMatch(false);
    }
  }, [codeValue, diagnosisValue, codes]);

  // Manejar cambio en campo de nombre
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNameSearchTerm(value);
    onDiagnosisChange(value);

    // Limpiar código si el usuario está escribiendo nuevo diagnóstico
    if (value !== diagnosisValue) {
      onCodeChange("");
    }
  };

  // Manejar cambio en campo de código
  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase();
    setCodeSearchTerm(value);
    onCodeChange(value);

    // Limpiar nombre si el usuario está escribiendo nuevo código
    if (value !== codeValue) {
      onDiagnosisChange("");
    }
  };

  // Seleccionar diagnóstico de la lista (búsqueda por nombre)
  const handleSelectFromNameSearch = (code: (typeof codes)[0]) => {
    onDiagnosisChange(code.icdName);
    onCodeChange(code.icdCode);
    setNameSearchTerm("");
    setShowNameResults(false);
  };

  // Seleccionar código de la lista (búsqueda por código)
  const handleSelectFromCodeSearch = (code: (typeof codes)[0]) => {
    onDiagnosisChange(code.icdName);
    onCodeChange(code.icdCode);
    setCodeSearchTerm("");
    setShowCodeResults(false);
  };

  // Cerrar resultados al hacer clic fuera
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

  return (
    <div className="grid grid-cols-12 gap-2">
      {/* Campo de Diagnóstico (9 columnas) */}
      <div className="col-span-9 name-search-container relative">
        <div className="relative">
          <Input
            ref={nameInputRef}
            type="text"
            placeholder={diagnosisPlaceholder}
            value={nameSearchTerm || diagnosisValue}
            onChange={handleNameChange}
            onFocus={() => {
              if (nameSearchTerm.length >= 2) {
                setShowNameResults(true);
              }
            }}
            disabled={disabled}
            className={cn(
              "pr-8",
              isValidMatch && diagnosisValue && "border-green-500"
            )}
          />

          {/* Iconos de estado */}
          <div className="absolute right-2 top-1/2 -translate-y-1/2">
            {loading && nameSearchTerm && (
              <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
            )}
            {isValidMatch && diagnosisValue && !nameSearchTerm && (
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            )}
            {!nameSearchTerm && !diagnosisValue && (
              <Search className="w-4 h-4 text-gray-400" />
            )}
          </div>

          {/* Resultados de búsqueda por nombre */}
          {showNameResults && !loading && codes.length > 0 && (
            <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
              {codes.slice(0, 10).map((code) => (
                <button
                  key={code.id}
                  type="button"
                  onClick={() => handleSelectFromNameSearch(code)}
                  className="w-full text-left px-3 py-2 hover:bg-blue-50 border-b border-gray-100 last:border-b-0 transition-colors"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {code.icdName}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {code.setName}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded flex-shrink-0">
                      {code.icdCode}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Sin resultados */}
          {showNameResults &&
            !loading &&
            codes.length === 0 &&
            nameSearchTerm.length >= 2 && (
              <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg p-3 text-center">
                <p className="text-sm text-gray-500">No se encontraron resultados</p>
              </div>
            )}
        </div>
      </div>

      {/* Campo de Código CIE-10 (3 columnas) */}
      <div className="col-span-3 code-search-container relative">
        <div className="relative">
          <Input
            ref={codeInputRef}
            type="text"
            placeholder={codePlaceholder}
            value={codeSearchTerm || codeValue}
            onChange={handleCodeChange}
            onFocus={() => {
              if (codeSearchTerm.length >= 1) {
                setShowCodeResults(true);
              }
            }}
            disabled={disabled}
            className={cn(
              "uppercase font-mono pr-8",
              isValidMatch && codeValue && "border-green-500"
            )}
            maxLength={10}
          />

          {/* Iconos de estado */}
          <div className="absolute right-2 top-1/2 -translate-y-1/2">
            {loading && codeSearchTerm && (
              <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
            )}
            {isValidMatch && codeValue && !codeSearchTerm && (
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            )}
          </div>

          {/* Resultados de búsqueda por código */}
          {showCodeResults && !loading && codes.length > 0 && (
            <div className="absolute z-50 w-96 right-0 mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
              {codes.slice(0, 15).map((code) => (
                <button
                  key={code.id}
                  type="button"
                  onClick={() => handleSelectFromCodeSearch(code)}
                  className="w-full text-left px-3 py-2 hover:bg-blue-50 border-b border-gray-100 last:border-b-0 transition-colors"
                >
                  <div className="flex items-start gap-2">
                    <span className="text-sm font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded flex-shrink-0">
                      {code.icdCode}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">
                        {code.icdName}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Sin resultados */}
          {showCodeResults &&
            !loading &&
            codes.length === 0 &&
            codeSearchTerm.length >= 1 && (
              <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg p-3 text-center">
                <p className="text-sm text-gray-500">No se encontró</p>
              </div>
            )}
        </div>
      </div>
    </div>
  );
}