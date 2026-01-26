// components/ICD10OdontologyDiagnosisRow.tsx
// VERSIÓN CON CHECKBOXES PARA PRE, DEF, FOM

"use client";

import { useState, useEffect, useRef } from "react";
import { useICD10 } from "@/src/presentation/hooks/useICD10";
import { Input } from "@/components/ui/input";
import { Loader2, CheckCircle2, Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface ICD10OdontologyDiagnosisRowProps {
  // Valores de diagnóstico y código CIE-10
  diagnosisValue: string;
  codeValue: string;

  // Valores de checkboxes (ahora son strings: 'X' o '')
  preValue: string;
  defValue: string;
  fomValue: string;

  // Callbacks
  onDiagnosisChange: (value: string) => void;
  onCodeChange: (value: string) => void;
  onPreChange: (value: string) => void;
  onDefChange: (value: string) => void;
  onFomChange: (value: string) => void;

  // Props de estilo/UI
  diagnosisPlaceholder?: string;
  codePlaceholder?: string;
  disabled?: boolean;
}

/**
 * Componente de fila de diagnóstico para Odontología MSP-014
 * 
 * Layout: [Diagnóstico (7)] [CIE-10 (2)] [PRE ☑] [DEF ☑] [FOM ☑]
 * 
 * Características:
 * - Búsqueda bidireccional en CIE-10 (código o nombre)
 * - Checkboxes para PRE, DEF, FOM (marcan 'X' al activarse)
 * - Validación visual con check verde
 * - Debounce de 500ms en búsqueda de diagnóstico
 * - Debounce de 300ms en búsqueda de código
 */
export function ICD10OdontologyDiagnosisRow({
  diagnosisValue,
  codeValue,
  preValue,
  defValue,
  fomValue,
  onDiagnosisChange,
  onCodeChange,
  onPreChange,
  onDefChange,
  onFomChange,
  diagnosisPlaceholder = "Diagnóstico",
  codePlaceholder = "CIE-10",
  disabled = false,
}: ICD10OdontologyDiagnosisRowProps) {
  // ============================================
  // ESTADOS Y LÓGICA DE BÚSQUEDA CIE-10
  // ============================================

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

  // Debounce para búsqueda de código (300ms)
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

    if (value !== diagnosisValue) {
      onCodeChange("");
    }
  };

  // Manejar cambio en campo de código
  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase();
    setCodeSearchTerm(value);
    onCodeChange(value);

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

  // ============================================
  // HANDLERS PARA CHECKBOXES
  // ============================================

  const toggleCheckbox = (field: 'pre' | 'def' | 'fom') => {
    const handlers = {
      pre: onPreChange,
      def: onDefChange,
      fom: onFomChange,
    };
    
    const values = { pre: preValue, def: defValue, fom: fomValue };
    const currentValue = values[field];
    
    // Toggle: si es 'X' → '', si es '' → 'X'
    handlers[field](currentValue === 'X' ? '' : 'X');
  };

  return (
    <div className="grid grid-cols-12 gap-2">
      {/* ============================================ */}
      {/* CAMPO 1: DIAGNÓSTICO (7 columnas) */}
      {/* ============================================ */}
      <div className="col-span-7 name-search-container relative">
        <div className="relative">
          <Input
            ref={nameInputRef}
            type="text"
            placeholder={diagnosisPlaceholder}
            value={nameSearchTerm || diagnosisValue}
            onChange={handleNameChange}
            onFocus={() => {
              if ((nameSearchTerm || diagnosisValue).length >= 2) {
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
                  className="w-full text-left px-3 py-2 hover:bg-green-50 border-b border-gray-100 last:border-b-0 transition-colors"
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
                    <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded flex-shrink-0">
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

      {/* ============================================ */}
      {/* CAMPO 2: CIE-10 (2 columnas) */}
      {/* ============================================ */}
      <div className="col-span-2 code-search-container relative">
        <div className="relative">
          <Input
            ref={codeInputRef}
            type="text"
            placeholder={codePlaceholder}
            value={codeSearchTerm || codeValue}
            onChange={handleCodeChange}
            onFocus={() => {
              if ((codeSearchTerm || codeValue).length >= 1) {
                setShowCodeResults(true);
              }
            }}
            disabled={disabled}
            className={cn(
              "uppercase font-mono pr-8 text-center",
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
                  className="w-full text-left px-3 py-2 hover:bg-green-50 border-b border-gray-100 last:border-b-0 transition-colors"
                >
                  <div className="flex items-start gap-2">
                    <span className="text-sm font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded flex-shrink-0">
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

      {/* ============================================ */}
      {/* CHECKBOXES: PRE, DEF, FOM */}
      {/* ============================================ */}

      {/* Campo 3: PRE - CHECKBOX (1 columna) */}
      <div className="col-span-1 flex items-center justify-center">
        <input
          type="checkbox"
          checked={preValue === 'X'}
          onChange={() => toggleCheckbox('pre')}
          disabled={disabled}
          className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500 cursor-pointer"
        />
      </div>

      {/* Campo 4: DEF - CHECKBOX (1 columna) */}
      <div className="col-span-1 flex items-center justify-center">
        <input
          type="checkbox"
          checked={defValue === 'X'}
          onChange={() => toggleCheckbox('def')}
          disabled={disabled}
          className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500 cursor-pointer"
        />
      </div>

      {/* Campo 5: FOM - CHECKBOX (1 columna) */}
      <div className="col-span-1 flex items-center justify-center">
        <input
          type="checkbox"
          checked={fomValue === 'X'}
          onChange={() => toggleCheckbox('fom')}
          disabled={disabled}
          className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500 cursor-pointer"
        />
      </div>
    </div>
  );
}