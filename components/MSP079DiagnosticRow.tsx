// components/MSP079DiagnosticRow.tsx
// VERSIÓN CON SOPORTE CIE-10 Y OIT BIDIRECCIONAL CON EXCLUSIÓN MUTUA

"use client";

import React, { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useICD10 } from "@/src/presentation/hooks/useICD10";
import { useOIT } from "@/src/presentation/hooks/useOIT";
import { Loader2, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface MSP079DiagnosticRowProps {
  // Valores
  descripcion: string;
  cie: string;
  oit: string;
  presuntivo: string;
  defInicial: string;
  defInicialCL: string;
  defControl: string;
  
  // Handlers
  onDescripcionChange: (value: string) => void;
  onCieChange: (value: string) => void;
  onOitChange: (value: string) => void;
  onPresuntivoChange: (value: string) => void;
  onDefInicialChange: (value: string) => void;
  onDefInicialCLChange: (value: string) => void;
  onDefControlChange: (value: string) => void;
  onRemove: () => void;
}

export const MSP079DiagnosticRow: React.FC<MSP079DiagnosticRowProps> = ({
  descripcion,
  cie,
  oit,
  presuntivo,
  defInicial,
  defInicialCL,
  defControl,
  onDescripcionChange,
  onCieChange,
  onOitChange,
  onPresuntivoChange,
  onDefInicialChange,
  onDefInicialCLChange,
  onDefControlChange,
  onRemove,
}) => {
  // Estados locales para búsqueda
  const [nameSearchTerm, setNameSearchTerm] = useState("");
  const [cieCodeSearchTerm, setCieCodeSearchTerm] = useState("");
  const [oitCodeSearchTerm, setOitCodeSearchTerm] = useState("");
  const [debouncedNameSearch, setDebouncedNameSearch] = useState("");
  const [debouncedCieCodeSearch, setDebouncedCieCodeSearch] = useState("");
  const [debouncedOitCodeSearch, setDebouncedOitCodeSearch] = useState("");
  const [showNameResults, setShowNameResults] = useState(false);
  const [showCieCodeResults, setShowCieCodeResults] = useState(false);
  const [showOitCodeResults, setShowOitCodeResults] = useState(false);
  const [isValidCieMatch, setIsValidCieMatch] = useState(false);
  const [isValidOitMatch, setIsValidOitMatch] = useState(false);
  const [activeSystem, setActiveSystem] = useState<"CIE" | "OIT" | null>(null);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const cieInputRef = useRef<HTMLInputElement>(null);
  const oitInputRef = useRef<HTMLInputElement>(null);

  // Hooks para CIE-10 y OIT
  const { codes: cieCodes, loading: cieLoading, searchCodes: searchCieCodes } = useICD10(false);
  const { codes: oitCodes, loading: oitLoading, searchCodes: searchOitCodes } = useOIT(false);

  // ===== DEBOUNCE =====
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedNameSearch(nameSearchTerm);
    }, 500);
    return () => clearTimeout(timer);
  }, [nameSearchTerm]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedCieCodeSearch(cieCodeSearchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [cieCodeSearchTerm]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedOitCodeSearch(oitCodeSearchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [oitCodeSearchTerm]);

  // ===== BÚSQUEDA POR NOMBRE =====
  useEffect(() => {
    if (debouncedNameSearch.trim().length >= 2) {
      if (activeSystem !== "OIT") {
        searchCieCodes(debouncedNameSearch);
      }
      if (activeSystem !== "CIE") {
        searchOitCodes(debouncedNameSearch);
      }
      setShowNameResults(true);
    } else {
      setShowNameResults(false);
    }
  }, [debouncedNameSearch, searchCieCodes, searchOitCodes, activeSystem]);

  // ===== BÚSQUEDA POR CÓDIGO CIE =====
  useEffect(() => {
    if (debouncedCieCodeSearch.trim().length >= 1 && activeSystem !== "OIT") {
      searchCieCodes(debouncedCieCodeSearch);
      setShowCieCodeResults(true);
    } else {
      setShowCieCodeResults(false);
    }
  }, [debouncedCieCodeSearch, searchCieCodes, activeSystem]);

  // ===== BÚSQUEDA POR CÓDIGO OIT =====
  useEffect(() => {
    if (debouncedOitCodeSearch.trim().length >= 1 && activeSystem !== "CIE") {
      searchOitCodes(debouncedOitCodeSearch);
      setShowOitCodeResults(true);
    } else {
      setShowOitCodeResults(false);
    }
  }, [debouncedOitCodeSearch, searchOitCodes, activeSystem]);

  // ===== VALIDACIÓN CIE-10 =====
  useEffect(() => {
    if (cie && descripcion && !oit) {
      const matchingCode = cieCodes.find(
        (c) => c.icdCode === cie && c.icdName === descripcion
      );
      setIsValidCieMatch(!!matchingCode);
    } else {
      setIsValidCieMatch(false);
    }
  }, [cie, descripcion, cieCodes, oit]);

  // ===== VALIDACIÓN OIT =====
  useEffect(() => {
    if (oit && descripcion && !cie) {
      const matchingCode = oitCodes.find(
        (c) => c.oitCode === oit && c.oitName === descripcion
      );
      setIsValidOitMatch(!!matchingCode);
    } else {
      setIsValidOitMatch(false);
    }
  }, [oit, descripcion, oitCodes, cie]);

  // ===== DETERMINAR SISTEMA ACTIVO =====
  useEffect(() => {
    if (cie || cieCodeSearchTerm) {
      setActiveSystem("CIE");
    } else if (oit || oitCodeSearchTerm) {
      setActiveSystem("OIT");
    } else if (nameSearchTerm) {
      // Si solo hay búsqueda por nombre, no bloquear ninguno aún
      setActiveSystem(null);
    } else {
      setActiveSystem(null);
    }
  }, [cie, oit, cieCodeSearchTerm, oitCodeSearchTerm, nameSearchTerm]);

  // ===== HANDLERS =====
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNameSearchTerm(value);
    onDescripcionChange(value);

    if (value === "") {
      onCieChange("");
      onOitChange("");
    }
  };

  const handleCieCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase();
    setCieCodeSearchTerm(value);
    onCieChange(value);

    if (value) {
      // Bloquear OIT
      onOitChange("");
      setOitCodeSearchTerm("");
    }

    if (value === "") {
      onDescripcionChange("");
    }
  };

  const handleOitCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase();
    setOitCodeSearchTerm(value);
    onOitChange(value);

    if (value) {
      // Bloquear CIE
      onCieChange("");
      setCieCodeSearchTerm("");
    }

    if (value === "") {
      onDescripcionChange("");
    }
  };

  // Seleccionar desde búsqueda por nombre
  const handleSelectFromNameSearch = (code: any, system: "CIE" | "OIT") => {
    if (system === "CIE") {
      onDescripcionChange(code.icdName);
      onCieChange(code.icdCode);
      onOitChange("");
    } else {
      onDescripcionChange(code.oitName);
      onOitChange(code.oitCode);
      onCieChange("");
    }
    
    setNameSearchTerm("");
    setCieCodeSearchTerm("");
    setOitCodeSearchTerm("");
    setShowNameResults(false);
  };

  // Seleccionar desde búsqueda por código CIE
  const handleSelectFromCieCodeSearch = (code: any) => {
    onDescripcionChange(code.icdName);
    onCieChange(code.icdCode);
    onOitChange("");
    setCieCodeSearchTerm("");
    setNameSearchTerm("");
    setShowCieCodeResults(false);
  };

  // Seleccionar desde búsqueda por código OIT
  const handleSelectFromOitCodeSearch = (code: any) => {
    onDescripcionChange(code.oitName);
    onOitChange(code.oitCode);
    onCieChange("");
    setOitCodeSearchTerm("");
    setNameSearchTerm("");
    setShowOitCodeResults(false);
  };

  // ===== CLICK OUTSIDE =====
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (
        !target.closest(".name-search-container") &&
        !target.closest(".cie-code-search-container") &&
        !target.closest(".oit-code-search-container")
      ) {
        setShowNameResults(false);
        setShowCieCodeResults(false);
        setShowOitCodeResults(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Toggle para checkboxes
  const toggleCheckbox = (field: 'presuntivo' | 'defInicial' | 'defInicialCL' | 'defControl') => {
    const handlers = {
      presuntivo: onPresuntivoChange,
      defInicial: onDefInicialChange,
      defInicialCL: onDefInicialCLChange,
      defControl: onDefControlChange,
    };
    
    const values = { presuntivo, defInicial, defInicialCL, defControl };
    const currentValue = values[field];
    
    handlers[field](currentValue === 'X' ? '' : 'X');
  };

  // Determinar qué códigos mostrar en búsqueda por nombre
  const getNameSearchCodes = () => {
    if (activeSystem === "CIE") return cieCodes;
    if (activeSystem === "OIT") return oitCodes;
    // Si no hay sistema activo, mostrar ambos
    return [...cieCodes, ...oitCodes];
  };

  return (
    <div className="grid grid-cols-10 border-b border-gray-100">
      {/* 1. DESCRIPCIÓN DEL DIAGNÓSTICO (col-span-3) */}
      <div className="col-span-3 p-2 name-search-container relative">
        <div className="relative">
          <Input
            ref={nameInputRef}
            type="text"
            placeholder="Buscar diagnóstico..."
            value={nameSearchTerm || descripcion}
            onChange={handleNameChange}
            onFocus={() => {
              if ((nameSearchTerm || descripcion).length >= 2) {
                setShowNameResults(true);
              }
            }}
            className={cn(
              "pr-8",
              isValidCieMatch && descripcion && "border-green-500",
              isValidOitMatch && descripcion && "border-blue-500"
            )}
          />

          {/* Iconos de estado */}
          <div className="absolute right-2 top-1/2 -translate-y-1/2">
            {(cieLoading || oitLoading) && nameSearchTerm && (
              <Loader2 className="w-4 h-4 animate-spin text-gray-500" />
            )}
            {isValidCieMatch && descripcion && !nameSearchTerm && (
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            )}
            {isValidOitMatch && descripcion && !nameSearchTerm && (
              <CheckCircle2 className="w-4 h-4 text-blue-500" />
            )}
          </div>

          {/* Dropdown de resultados por nombre */}
          {showNameResults && !cieLoading && !oitLoading && getNameSearchCodes().length > 0 && (
            <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
              {getNameSearchCodes().slice(0, 10).map((code) => {
                const isCie = 'icdCode' in code;
                return (
                  <button
                    key={code.id}
                    type="button"
                    onClick={() => handleSelectFromNameSearch(code, isCie ? "CIE" : "OIT")}
                    className={cn(
                      "w-full text-left px-3 py-2 border-b border-gray-100 last:border-b-0",
                      isCie ? "hover:bg-green-50" : "hover:bg-blue-50"
                    )}
                    disabled={isCie ? activeSystem === "OIT" : activeSystem === "CIE"}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {isCie ? code.icdName : code.oitName}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {code.setName} • {isCie ? 'CIE-10' : 'OIT'}
                        </p>
                      </div>
                      <span className={cn(
                        "text-xs font-semibold px-2 py-0.5 rounded flex-shrink-0",
                        isCie ? "text-green-600 bg-green-50" : "text-blue-600 bg-blue-50"
                      )}>
                        {isCie ? code.icdCode : code.oitCode}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Sin resultados */}
          {showNameResults && !cieLoading && !oitLoading && getNameSearchCodes().length === 0 && nameSearchTerm.length >= 2 && (
            <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg p-3 text-center">
              <p className="text-sm text-gray-500">No se encontraron resultados</p>
            </div>
          )}
        </div>
      </div>

      {/* 2. CIE (col-span-1) */}
      <div className="col-span-1 p-2 cie-code-search-container relative">
        <div className="relative">
          <Input
            ref={cieInputRef}
            type="text"
            placeholder="CIE"
            value={cieCodeSearchTerm || cie}
            onChange={handleCieCodeChange}
            onFocus={() => {
              if ((cieCodeSearchTerm || cie).length >= 1) {
                setShowCieCodeResults(true);
              }
            }}
            disabled={activeSystem === "OIT"}
            className={cn(
              "uppercase font-mono pr-8",
              activeSystem === "OIT" && "bg-gray-100 cursor-not-allowed",
              isValidCieMatch && cie && "border-green-500"
            )}
            maxLength={10}
          />

          {/* Iconos de estado */}
          <div className="absolute right-2 top-1/2 -translate-y-1/2">
            {cieLoading && cieCodeSearchTerm && (
              <Loader2 className="w-4 h-4 animate-spin text-green-500" />
            )}
            {isValidCieMatch && cie && !cieCodeSearchTerm && (
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            )}
          </div>

          {/* Dropdown de resultados por código CIE */}
          {showCieCodeResults && !cieLoading && cieCodes.length > 0 && (
            <div className="absolute z-50 w-96 right-0 mt-1 bg-white border border-green-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
              {cieCodes.slice(0, 15).map((code) => (
                <button
                  key={code.id}
                  type="button"
                  onClick={() => handleSelectFromCieCodeSearch(code)}
                  className="w-full text-left px-3 py-2 hover:bg-green-50 border-b border-gray-100 last:border-b-0"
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

          {/* Sin resultados CIE */}
          {showCieCodeResults && !cieLoading && cieCodes.length === 0 && cieCodeSearchTerm.length >= 1 && (
            <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg p-3 text-center">
              <p className="text-sm text-gray-500">No se encontró</p>
            </div>
          )}
        </div>
      </div>

      {/* 3. OIT (col-span-1) */}
      <div className="col-span-1 p-2 oit-code-search-container relative">
        <div className="relative">
          <Input
            ref={oitInputRef}
            type="text"
            placeholder="OIT"
            value={oitCodeSearchTerm || oit}
            onChange={handleOitCodeChange}
            onFocus={() => {
              if ((oitCodeSearchTerm || oit).length >= 1) {
                setShowOitCodeResults(true);
              }
            }}
            disabled={activeSystem === "CIE"}
            className={cn(
              "uppercase font-mono pr-8",
              activeSystem === "CIE" && "bg-gray-100 cursor-not-allowed",
              isValidOitMatch && oit && "border-blue-500"
            )}
            maxLength={10}
          />

          {/* Iconos de estado */}
          <div className="absolute right-2 top-1/2 -translate-y-1/2">
            {oitLoading && oitCodeSearchTerm && (
              <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
            )}
            {isValidOitMatch && oit && !oitCodeSearchTerm && (
              <CheckCircle2 className="w-4 h-4 text-blue-500" />
            )}
          </div>

          {/* Dropdown de resultados por código OIT */}
          {showOitCodeResults && !oitLoading && oitCodes.length > 0 && (
            <div className="absolute z-50 w-96 right-0 mt-1 bg-white border border-blue-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
              {oitCodes.slice(0, 15).map((code) => (
                <button
                  key={code.id}
                  type="button"
                  onClick={() => handleSelectFromOitCodeSearch(code)}
                  className="w-full text-left px-3 py-2 hover:bg-blue-50 border-b border-gray-100 last:border-b-0"
                >
                  <div className="flex items-start gap-2">
                    <span className="text-sm font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded flex-shrink-0">
                      {code.oitCode}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">
                        {code.oitName}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Sin resultados OIT */}
          {showOitCodeResults && !oitLoading && oitCodes.length === 0 && oitCodeSearchTerm.length >= 1 && (
            <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg p-3 text-center">
              <p className="text-sm text-gray-500">No se encontró</p>
            </div>
          )}
        </div>
      </div>

      {/* 4. Presuntivo - CHECKBOX (col-span-1) */}
      <div className="col-span-1 p-2 flex items-center justify-center">
        <input
          type="checkbox"
          checked={presuntivo === 'X'}
          onChange={() => toggleCheckbox('presuntivo')}
          className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500 cursor-pointer"
        />
      </div>

      {/* 5. Def. Inicial - CHECKBOX (col-span-1) */}
      <div className="col-span-1 p-2 flex items-center justify-center">
        <input
          type="checkbox"
          checked={defInicial === 'X'}
          onChange={() => toggleCheckbox('defInicial')}
          className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500 cursor-pointer"
        />
      </div>

      {/* 6. Def. Inicial C.L. - CHECKBOX (col-span-1) */}
      <div className="col-span-1 p-2 flex items-center justify-center">
        <input
          type="checkbox"
          checked={defInicialCL === 'X'}
          onChange={() => toggleCheckbox('defInicialCL')}
          className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500 cursor-pointer"
        />
      </div>

      {/* 7. Def. Control - CHECKBOX (col-span-1) */}
      <div className="col-span-1 p-2 flex items-center justify-center">
        <input
          type="checkbox"
          checked={defControl === 'X'}
          onChange={() => toggleCheckbox('defControl')}
          className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500 cursor-pointer"
        />
      </div>

      {/* 8. Botón eliminar (col-span-1) */}
      <div className="col-span-1 p-2 flex items-center justify-center">
        <Button
          type="button"
          variant="outline"
          className="text-red-600 hover:bg-red-50 h-8 w-8 p-0"
          onClick={onRemove}
        >
          ✕
        </Button>
      </div>
    </div>
  );
};