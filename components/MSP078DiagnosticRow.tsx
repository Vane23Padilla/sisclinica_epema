// components/MSP078DiagnosticRow.tsx

"use client";

import React, { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useICD10 } from "@/src/presentation/hooks/useICD10";
import { useOIT } from "@/src/presentation/hooks/useOIT";
import { Loader2, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface MSP078DiagnosticRowProps {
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

export const MSP078DiagnosticRow: React.FC<MSP078DiagnosticRowProps> = ({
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
  // ✅ Sistema activo
  const [activeSystem, setActiveSystem] = useState<"CIE" | "OIT" | null>(null);

  // Estados búsqueda CIE
  const [nameSearchTerm, setNameSearchTerm] = useState("");
  const [cieSearchTerm, setCieSearchTerm] = useState("");
  const [debouncedNameSearch, setDebouncedNameSearch] = useState("");
  const [debouncedCieSearch, setDebouncedCieSearch] = useState("");
  const [showNameResults, setShowNameResults] = useState(false);
  const [showCieResults, setShowCieResults] = useState(false);
  const [isValidCieMatch, setIsValidCieMatch] = useState(false);

  // Estados búsqueda OIT
  const [oitSearchTerm, setOitSearchTerm] = useState("");
  const [debouncedOitSearch, setDebouncedOitSearch] = useState("");
  const [showOitResults, setShowOitResults] = useState(false);
  const [isValidOitMatch, setIsValidOitMatch] = useState(false);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const cieInputRef = useRef<HTMLInputElement>(null);
  const oitInputRef = useRef<HTMLInputElement>(null);

  // ✅ Hooks - autoLoad=false para búsqueda manual
  const { codes: cieCodes, loading: cieLoading, searchCodes: searchCieCodes } = useICD10(false);
  const { codes: oitCodes, loading: oitLoading, searchCodes: searchOitCodes } = useOIT(false);

  // Determinar sistema activo
  useEffect(() => {
    if (cie && !oit) {
      setActiveSystem("CIE");
    } else if (oit && !cie) {
      setActiveSystem("OIT");
    } else if (!cie && !oit) {
      setActiveSystem(null);
    }
  }, [cie, oit]);

  // Debounce nombre (500ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedNameSearch(nameSearchTerm);
    }, 500);
    return () => clearTimeout(timer);
  }, [nameSearchTerm]);

  // Debounce CIE (300ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedCieSearch(cieSearchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [cieSearchTerm]);

  // Debounce OIT (300ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedOitSearch(oitSearchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [oitSearchTerm]);

  // ✅ Ejecutar búsqueda CIE por nombre
  useEffect(() => {
    if (debouncedNameSearch.trim().length >= 2 && activeSystem !== "OIT") {
      searchCieCodes(debouncedNameSearch);
      setShowNameResults(true);
    } else {
      setShowNameResults(false);
    }
  }, [debouncedNameSearch, searchCieCodes, activeSystem]);

  // ✅ Ejecutar búsqueda CIE por código
  useEffect(() => {
    if (debouncedCieSearch.trim().length >= 1 && activeSystem !== "OIT") {
      searchCieCodes(debouncedCieSearch);
      setShowCieResults(true);
    } else {
      setShowCieResults(false);
    }
  }, [debouncedCieSearch, searchCieCodes, activeSystem]);

  // ✅ Ejecutar búsqueda OIT por código
  useEffect(() => {
    if (debouncedOitSearch.trim().length >= 1 && activeSystem !== "CIE") {
      searchOitCodes(debouncedOitSearch);
      setShowOitResults(true);
    } else {
      setShowOitResults(false);
    }
  }, [debouncedOitSearch, searchOitCodes, activeSystem]);

  // Validar CIE
  useEffect(() => {
    if (cie && descripcion && activeSystem === "CIE") {
      const matchingCode = cieCodes.find(
        (c) => c.icdCode === cie && c.icdName === descripcion
      );
      setIsValidCieMatch(!!matchingCode);
    } else {
      setIsValidCieMatch(false);
    }
  }, [cie, descripcion, cieCodes, activeSystem]);

  // Validar OIT
  useEffect(() => {
    if (oit && descripcion && activeSystem === "OIT") {
      const matchingCode = oitCodes.find(
        (c) => c.oitCode === oit && c.oitName === descripcion
      );
      setIsValidOitMatch(!!matchingCode);
    } else {
      setIsValidOitMatch(false);
    }
  }, [oit, descripcion, oitCodes, activeSystem]);

  // Manejar cambio en campo de nombre
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNameSearchTerm(value);
    onDescripcionChange(value);

    if (value !== descripcion) {
      onCieChange("");
      onOitChange("");
    }
  };

  // Manejar cambio en campo de código CIE
  const handleCieChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase();
    setCieSearchTerm(value);
    onCieChange(value);

    if (value) {
      onOitChange("");
      setActiveSystem("CIE");
    }

    if (value !== cie) {
      onDescripcionChange("");
    }
  };

  // Manejar cambio en campo de código OIT
  const handleOitChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase();
    setOitSearchTerm(value);
    onOitChange(value);

    if (value) {
      onCieChange("");
      setActiveSystem("OIT");
    }

    if (value !== oit) {
      onDescripcionChange("");
    }
  };

  // Seleccionar diagnóstico de la lista (búsqueda por nombre CIE)
  const handleSelectFromNameSearch = (code: (typeof cieCodes)[0]) => {
    onDescripcionChange(code.icdName);
    onCieChange(code.icdCode);
    onOitChange("");
    setActiveSystem("CIE");
    setNameSearchTerm("");
    setShowNameResults(false);
  };

  // Seleccionar código de la lista (búsqueda por código CIE)
  const handleSelectFromCieSearch = (code: (typeof cieCodes)[0]) => {
    onDescripcionChange(code.icdName);
    onCieChange(code.icdCode);
    onOitChange("");
    setActiveSystem("CIE");
    setCieSearchTerm("");
    setShowCieResults(false);
  };

  // Seleccionar código de la lista (búsqueda por código OIT)
  const handleSelectFromOitSearch = (code: (typeof oitCodes)[0]) => {
    onDescripcionChange(code.oitName);
    onOitChange(code.oitCode);
    onCieChange("");
    setActiveSystem("OIT");
    setOitSearchTerm("");
    setShowOitResults(false);
  };

  // Cerrar resultados al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (
        !target.closest(".name-search-container") &&
        !target.closest(".cie-search-container") &&
        !target.closest(".oit-search-container")
      ) {
        setShowNameResults(false);
        setShowCieResults(false);
        setShowOitResults(false);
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
              if (nameSearchTerm.length >= 2) {
                setShowNameResults(true);
              }
            }}
            className={cn(
              "pr-8",
              (isValidCieMatch || isValidOitMatch) && descripcion && "border-green-500"
            )}
          />

          {/* Iconos de estado */}
          <div className="absolute right-2 top-1/2 -translate-y-1/2">
            {(cieLoading || oitLoading) && nameSearchTerm && (
              <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
            )}
            {(isValidCieMatch || isValidOitMatch) && descripcion && !nameSearchTerm && (
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            )}
          </div>

          {/* Dropdown de resultados por nombre (solo CIE cuando no hay OIT activo) */}
          {showNameResults && !cieLoading && cieCodes.length > 0 && activeSystem !== "OIT" && (
            <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
              {cieCodes.slice(0, 10).map((code) => (
                <button
                  key={code.id}
                  type="button"
                  onClick={() => handleSelectFromNameSearch(code)}
                  className="w-full text-left px-3 py-2 hover:bg-green-50 border-b border-gray-100 last:border-b-0"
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
          {showNameResults && !cieLoading && cieCodes.length === 0 && nameSearchTerm.length >= 2 && activeSystem !== "OIT" && (
            <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg p-3 text-center">
              <p className="text-sm text-gray-500">No se encontraron resultados</p>
            </div>
          )}
        </div>
      </div>

      {/* 2. CIE (col-span-1) */}
      <div className="col-span-1 p-2 cie-search-container relative">
        <div className="relative">
          <Input
            ref={cieInputRef}
            type="text"
            placeholder="CIE"
            value={cieSearchTerm || cie}
            onChange={handleCieChange}
            onFocus={() => {
              if (cieSearchTerm.length >= 1) {
                setShowCieResults(true);
              }
            }}
            disabled={activeSystem === "OIT"}
            className={cn(
              "uppercase font-mono pr-8",
              isValidCieMatch && cie && "border-green-500",
              activeSystem === "OIT" && "bg-gray-100 cursor-not-allowed"
            )}
            maxLength={10}
          />

          {/* Iconos de estado */}
          <div className="absolute right-2 top-1/2 -translate-y-1/2">
            {cieLoading && cieSearchTerm && (
              <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
            )}
            {isValidCieMatch && cie && !cieSearchTerm && (
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            )}
          </div>

          {/* Dropdown de resultados por código CIE */}
          {showCieResults && !cieLoading && cieCodes.length > 0 && activeSystem !== "OIT" && (
            <div className="absolute z-50 w-96 right-0 mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
              {cieCodes.slice(0, 15).map((code) => (
                <button
                  key={code.id}
                  type="button"
                  onClick={() => handleSelectFromCieSearch(code)}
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

          {/* Sin resultados */}
          {showCieResults && !cieLoading && cieCodes.length === 0 && cieSearchTerm.length >= 1 && (
            <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg p-3 text-center">
              <p className="text-sm text-gray-500">No se encontró</p>
            </div>
          )}
        </div>
      </div>

      {/* 3. OIT (col-span-1) ✅ AHORA FUNCIONAL */}
      <div className="col-span-1 p-2 oit-search-container relative">
        <div className="relative">
          <Input
            ref={oitInputRef}
            type="text"
            placeholder="OIT"
            value={oitSearchTerm || oit}
            onChange={handleOitChange}
            onFocus={() => {
              if (oitSearchTerm.length >= 1) {
                setShowOitResults(true);
              }
            }}
            disabled={activeSystem === "CIE"}
            className={cn(
              "uppercase font-mono pr-8",
              isValidOitMatch && oit && "border-green-500",
              activeSystem === "CIE" && "bg-gray-100 cursor-not-allowed"
            )}
            maxLength={10}
          />

          {/* Iconos de estado */}
          <div className="absolute right-2 top-1/2 -translate-y-1/2">
            {oitLoading && oitSearchTerm && (
              <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
            )}
            {isValidOitMatch && oit && !oitSearchTerm && (
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            )}
          </div>

          {/* Dropdown de resultados por código OIT */}
          {showOitResults && !oitLoading && oitCodes.length > 0 && activeSystem !== "CIE" && (
            <div className="absolute z-50 w-96 right-0 mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
              {oitCodes.slice(0, 15).map((code) => (
                <button
                  key={code.id}
                  type="button"
                  onClick={() => handleSelectFromOitSearch(code)}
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
                      <p className="text-xs text-gray-500">
                        {code.setName}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Sin resultados */}
          {showOitResults && !oitLoading && oitCodes.length === 0 && oitSearchTerm.length >= 1 && (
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