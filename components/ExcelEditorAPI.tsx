"use client";

import React, { useEffect, useState } from "react";

/* ==== Tipos globales para UMD/CDN ==== */
declare global {
  interface Window {
    luckysheet: any;
    LuckyExcel: any;
    ExcelJS: any; // ExcelJS para exportar con estilos e imágenes
  }
}

/* ==== Inyección de CSS utilitario ==== */
function injectOnce(id: string, css: string) {
  if (document.getElementById(id)) return;
  const style = document.createElement("style");
  style.id = id;
  style.textContent = css;
  document.head.appendChild(style);
}

/* ==== Carga de librerías (CDN) ==== */
async function ensureLuckyLibs() {
  if (window.luckysheet && window.LuckyExcel && window.ExcelJS) {
    // Asegura también el CSS de ocultar logo si se recarga dinámicamente
    injectOnce(
      "hide-luckysheet-logo",
      `
      /* Oculta SOLO el logo del encabezado; deja el resto intacto */
      .luckysheet_info_detail_logo,
      .luckysheet_info_detail .luckysheet_info_detail_logo,
      .luckysheet-icon-logo {
        display: none !important;
        visibility: hidden !important;
      }
    `
    );
    return;
  }

  const addLink = (href: string) =>
    new Promise<void>((res, rej) => {
      const l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = href;
      l.onload = () => res();
      l.onerror = () => rej(new Error(`CSS failed: ${href}`));
      document.head.appendChild(l);
    });

  const addScript = (src: string) =>
    new Promise<void>((res, rej) => {
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = () => res();
      s.onerror = () => rej(new Error(`Script failed: ${src}`));
      document.head.appendChild(s);
    });

  // CSS base + plugins + hoja principal
  await addLink("https://cdn.jsdelivr.net/npm/luckysheet@2.1.13/dist/plugins/css/pluginsCss.css");
  await addLink("https://cdn.jsdelivr.net/npm/luckysheet@2.1.13/dist/plugins/plugins.css");
  await addLink("https://cdn.jsdelivr.net/npm/luckysheet@2.1.13/dist/css/luckysheet.css");

  // Iconos de la barra de herramientas
  await addLink("https://cdn.jsdelivr.net/npm/luckysheet@2.1.13/dist/assets/iconfont/iconfont.css");

  // JS Luckysheet + plugins
  await addScript("https://cdn.jsdelivr.net/npm/luckysheet@2.1.13/dist/plugins/js/plugin.js");
  await addScript("https://cdn.jsdelivr.net/npm/luckysheet@2.1.13/dist/luckysheet.umd.js");

  // LuckyExcel (importar .xlsx -> luckysheet json)
  await addScript("https://cdn.jsdelivr.net/npm/luckyexcel@1.0.1/dist/luckyexcel.umd.js");

  // ExcelJS (exportar con estilos + imágenes)
  await addScript("https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js");

  if (!window.LuckyExcel || !window.luckysheet || !window.ExcelJS) {
    throw new Error("No se pudieron cargar las librerías requeridas.");
  }

  // Oculta SOLO el logo (mantén título, toolbar, etc.)
  injectOnce(
    "hide-luckysheet-logo",
    `
    .luckysheet_info_detail_logo,
    .luckysheet_info_detail .luckysheet_info_detail_logo,
    .luckysheet-icon-logo { display: none !important; visibility: hidden !important; }
  `
  );
}

/* ==== Helpers Base64 → File ==== */
function normalizeBase64(input: string) {
  let b64 = input.replace(/^data:.*;base64,/, "").replace(/\s+/g, "");
  const pad = b64.length % 4;
  if (pad === 2) b64 += "==";
  else if (pad === 3) b64 += "=";
  else if (pad !== 0) {
    b64 = b64.replace(/[^A-Za-z0-9+/=]/g, "");
    const pad2 = b64.length % 4;
    if (pad2 === 2) b64 += "==";
    else if (pad2 === 3) b64 += "=";
  }
  return b64;
}
function base64ToUint8Array(b64: string) {
  const clean = normalizeBase64(b64);
  const binary = atob(clean);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}
function base64ToXlsxFile(b64: string, filename = "plantilla.xlsx") {
  const bytes = base64ToUint8Array(b64);
  const blob = new Blob([bytes], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  return new File([blob], filename, { type: blob.type });
}

/* ==== API por id ==== */
async function getFormById(id: string) {
  const res = await fetch(`/api/forms/${id}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json(); // { data: base64 }
}

/* ==== Utils de estilos ==== */
function hexToARGB(hex?: string) {
  if (!hex) return undefined;
  const m = hex.trim().match(/^#?([0-9a-fA-F]{6})$/);
  if (!m) return undefined;
  return "FF" + m[1].toUpperCase();
}
function mapAlignH(ht?: number | string) {
  const v = typeof ht === "string" ? parseInt(ht) : ht;
  if (v === 1) return "center";
  if (v === 2) return "right";
  return "left";
}
function mapAlignV(vt?: number | string) {
  const v = typeof vt === "string" ? parseInt(vt) : vt;
  if (v === 0) return "top";
  if (v === 2) return "bottom";
  return "middle";
}
function numberFormatFromCt(ct?: any): string | undefined {
  if (!ct) return undefined;
  if (ct.fa) return ct.fa;
  return undefined;
}

/* ==== Cargar imagen remota a dataURL (si no ya es dataURL) ==== */
async function imageSrcToDataURL(src: string): Promise<{ dataUrl: string; ext: "png" | "jpeg" | "jpg" | "gif" }> {
  if (/^data:image\//i.test(src)) {
    // dataURL directa
    const ext = (src.match(/^data:image\/(\w+)/i)?.[1]?.toLowerCase() || "png") as any;
    return { dataUrl: src, ext: ext === "jpg" ? "jpeg" : (ext as any) };
  }
  // Intenta fetch con CORS (sirve si la imagen está en tu mismo dominio o con headers CORS)
  const resp = await fetch(src, { mode: "cors" });
  const blob = await resp.blob();
  const extGuess = (blob.type.split("/")[1] || "png").toLowerCase() as any;
  const dataUrl = await new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(blob);
  });
  return { dataUrl, ext: extGuess === "jpg" ? "jpeg" : extGuess };
}

/* ==== Exportar Luckysheet → ExcelJS con estilos + imágenes ==== */
async function exportWithStylesAndImages(luckysheetfile: any[], fileName: string) {
  const ExcelJS = window.ExcelJS;
  const wb = new ExcelJS.Workbook();

  for (const sh of luckysheetfile) {
    const ws = wb.addWorksheet((sh?.name || sh?.index?.toString() || "Hoja").slice(0, 31));

    // Column widths (aprox)
    const collen = sh?.config?.columnlen;
    if (collen && typeof collen === "object") {
      const maxC = Math.max(
        ...(sh?.data?.map((row: any[]) => (row ? row.length : 0)) || [0]),
        sh?.column || 0
      );
      const cols = [];
      for (let c = 0; c < maxC; c++) {
        const px = collen[c];
        (cols as any)[c] = { width: typeof px === "number" ? Math.max(5, Math.round(px / 7)) : 10 };
      }
      if (cols.length) (ws as any).columns = cols;
    }

    // Row heights
    const rowlen = sh?.config?.rowlen;
    if (rowlen && typeof rowlen === "object") {
      for (const rStr of Object.keys(rowlen)) {
        const r = parseInt(rStr, 10);
        const px = rowlen[r];
        if (typeof px === "number") {
          ws.getRow(r + 1).height = Math.max(10, Math.round(px * 0.75));
        }
      }
    }

    // Merges
    const merges = sh?.config?.merge;
    if (merges && typeof merges === "object") {
      for (const key of Object.keys(merges)) {
        const m = merges[key]; // { r, c, rs, cs }
        if (m && Number.isInteger(m.r) && Number.isInteger(m.c) && Number.isInteger(m.rs) && Number.isInteger(m.cs)) {
          ws.mergeCells(m.r + 1, m.c + 1, m.r + m.rs, m.c + m.cs);
        }
      }
    }

    // Bordes (básico)
    const borderInfo = sh?.config?.borderInfo;
    const applyBorder = (r1: number, c1: number, r2: number, c2: number, bobj: any) => {
      const styleMap: any = {
        1: "thin", 2: "hair", 3: "dotted", 4: "dashDot", 5: "dashDotDot", 6: "double",
        7: "medium", 8: "mediumDashed", 9: "mediumDashDot", 10: "mediumDashDotDot", 11: "slantDashDot", 12: "thick",
      };
      for (let r = r1; r <= r2; r++) {
        for (let c = c1; c <= c2; c++) {
          const cell = ws.getCell(r, c);
          const part = (side: "l" | "r" | "t" | "b") => {
            const bi = bobj?.[side];
            if (!bi) return undefined;
            const colorHex = hexToARGB(bi.color)?.slice(2);
            return {
              style: styleMap[bi.style] || "thin",
              color: colorHex ? { argb: "FF" + colorHex } : undefined,
            };
          };
          const bd: any = {};
          const left = part("l"), right = part("r"), top = part("t"), bottom = part("b");
          if (left) bd.left = left;
          if (right) bd.right = right;
          if (top) bd.top = top;
          if (bottom) bd.bottom = bottom;
          if (Object.keys(bd).length) cell.border = bd;
        }
      }
    };
    if (Array.isArray(borderInfo)) {
      for (const b of borderInfo) {
        if (b?.rangeType === "cell" && b?.value) {
          applyBorder(b.value.row_index + 1, b.value.col_index + 1, b.value.row_index + 1, b.value.col_index + 1, b.value);
        } else if (b?.rangeType === "range" && b?.value) {
          const r1 = (b.value.row?.[0] ?? 0) + 1;
          const r2 = (b.value.row?.[1] ?? 0) + 1;
          const c1 = (b.value.column?.[0] ?? 0) + 1;
          const c2 = (b.value.column?.[1] ?? 0) + 1;
          const oneSide = (type: string) => ({
            l: type === "border-left" || type === "border-all" ? b.value : undefined,
            r: type === "border-right" || type === "border-all" ? b.value : undefined,
            t: type === "border-top" || type === "border-all" ? b.value : undefined,
            b: type === "border-bottom" || type === "border-all" ? b.value : undefined,
          });
          applyBorder(r1, c1, r2, c2, oneSide(b.value.borderType || "border-all"));
        }
      }
    }

    // Valores + estilos por celda
    const data = sh?.data || [];
    for (let r = 0; r < data.length; r++) {
      const row = data[r];
      if (!row) continue;
      for (let c = 0; c < row.length; c++) {
        const cell = row[c];
        if (!cell || cell.v == null) continue;
        const v = cell.v;
        const ec = ws.getCell(r + 1, c + 1);

        if (typeof v === "object") {
          const t = v.ct?.t;
          const fmt = numberFormatFromCt(v.ct);

          if (v.f) {
            ec.value = { formula: String(v.f), result: v.v ?? undefined };
          } else if (t === "n" && typeof v.v === "number") {
            ec.value = v.v;
          } else if (t === "b" && typeof v.v === "boolean") {
            ec.value = v.v;
          } else if (t === "d" && v.v) {
            const d = new Date(v.v);
            ec.value = isNaN(d.getTime()) ? v.m ?? v.v : d;
          } else if (v.v != null) {
            ec.value = v.v;
          } else {
            ec.value = v.m ?? null;
          }

          if (fmt) ec.numFmt = fmt;

          // Fuente
          const font: any = {};
          if (v.bl) font.bold = true;
          if (v.it) font.italic = true;
          if (v.ul) font.underline = true;
          if (typeof v.fs === "number") font.size = v.fs;
          if (v.ff) font.name = v.ff;
          if (v.fc) font.color = { argb: hexToARGB(v.fc) };
          if (Object.keys(font).length) ec.font = font;

          // Alineación
          const alignment: any = {};
          if (v.ht != null) alignment.horizontal = mapAlignH(v.ht);
          if (v.vt != null) alignment.vertical = mapAlignV(v.vt);
          if (v.tb) alignment.wrapText = true;
          if (Object.keys(alignment).length) ec.alignment = alignment;

          // Fondo
          if (v.bg) {
            ec.fill = {
              type: "pattern",
              pattern: "solid",
              fgColor: { argb: hexToARGB(v.bg) },
            } as any;
          }
        } else {
          ec.value = v;
        }
      }
    }

    // Imágenes incrustadas (Luckysheet ≈ sh.images o sh.config?.image)
    // Estructura típica: sh.images = { id: { src, left, top, width, height, ... } }
    const imagesObj = sh?.images || sh?.config?.image || sh?.config?.images;
    if (imagesObj && typeof imagesObj === "object") {
      for (const key of Object.keys(imagesObj)) {
        const img = imagesObj[key];
        if (!img?.src) continue;
        try {
          const { dataUrl, ext } = await imageSrcToDataURL(img.src);
          const imageId = wb.addImage({ base64: dataUrl, extension: ext });

          // Posicionamiento aproximado: Luckysheet da px (left/top/width/height).
          // ExcelJS soporta tl (col/row flotantes) + ext (px).
          const leftPx = Number(img.left) || 0;
          const topPx = Number(img.top) || 0;
          const widthPx = Number(img.width) || 100;
          const heightPx = Number(img.height) || 100;

          // Conversión px -> columnas/filas aproximadas (8 px/pt, ~7 px por carácter)
          const col = leftPx / 64; // 64px ≈ 8.43 chars (default col width)
          const row = topPx / 20;  // 20px ≈ altura fila default

          ws.addImage(imageId, {
            tl: { col, row },
            ext: { width: widthPx, height: heightPx },
            editAs: "oneCell",
          } as any);
        } catch (e) {
          // Si hay CORS en imágenes remotas sin headers, no se podrán exportar
          console.warn("No se pudo exportar imagen:", img?.src, e);
        }
      }
    }
  }

  // Descarga
  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${fileName}.xlsx`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 0);
}

/* ==== Componente principal ==== */
export default function ExcelEditorAPI({
  id = "1",
  nombreSugerido = "Historia_Clinica_Odontologia",
}: {
  id?: string;
  nombreSugerido?: string;
}) {
  const [estado, setEstado] = useState("");
  const [error, setError] = useState("");
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    setEstado("Cargando...");
  }, []);

  useEffect(() => {
    if (!isClient) return;
    let cancel = false;

    const abrirDesdeApi = async () => {
      setEstado("Cargando...");
      setError("");

      try {
        await ensureLuckyLibs();
      } catch (e: any) {
        if (cancel) return;
        setError("No se cargaron dependencias (CDN).");
        setEstado("Error");
        return;
      }

      try {
        setEstado("Descargando plantilla desde API…");
        const res = await getFormById(id);
        const base64: string = res?.data;
        if (!base64) {
          if (cancel) return;
          setError("La API no devolvió datos Base64.");
          setEstado("Error");
          return;
        }

        const file = base64ToXlsxFile(base64, `form_${id}.xlsx`);

        await new Promise<void>((resolve, reject) => {
          try {
            window.LuckyExcel.transformExcelToLucky(
              file,
              (exportJson: any) => {
                if (cancel) return;
                if (!exportJson?.sheets?.length) {
                  reject(new Error("No se pudo convertir el Excel desde API."));
                  return;
                }

                try {
                  window.luckysheet?.destroy?.();
                } catch {}

                // Altura suficiente para ver toolbar e info
                const containerEl = document.getElementById("luckysheet-container");
                if (containerEl) {
                  containerEl.style.height = "88vh";
                  containerEl.style.minHeight = "600px";
                }

                window.luckysheet.create({
                  container: "luckysheet-container",
                  lang: "es",
                  allowEdit: true,
                  showinfobar: true,       // barra de título
                  showtoolbar: true,       // íconos visibles
                  showstatisticBar: true,  // barra inferior
                  sheetFormulaBar: true,
                  enableAddRow: true,
                  enableAddBackTop: true,
                  allowCopy: true,
                  enableSheetContextMenu: true,
                  data: exportJson.sheets,
                  title: exportJson.info?.name || `Formulario ${id}`,
                  userInfo: "Editor",
                });

                // Asegura que el logo permanezca oculto si Luckysheet reinyecta
                injectOnce(
                  "hide-luckysheet-logo",
                  `
                  .luckysheet_info_detail_logo,
                  .luckysheet_info_detail .luckysheet_info_detail_logo,
                  .luckysheet-icon-logo { display: none !important; visibility: hidden !important; }
                `
                );

                setEstado("Listo (editable)");
                setTimeout(() => {
                  try {
                    window.luckysheet?.resize?.();
                  } catch {}
                }, 50);

                resolve();
              },
              (err: any) => {
                reject(err || new Error("Fallo en LuckyExcel."));
              }
            );
          } catch (e) {
            reject(e);
          }
        });
      } catch (e: any) {
        if (cancel) return;
        console.error(e);
        setError(e?.message || "Fallo al abrir la plantilla desde API.");
        setEstado("Error");
        return;
      }
    };

    abrirDesdeApi();
    return () => {
      cancel = true;
      try {
        window.luckysheet?.destroy?.();
      } catch {}
    };
  }, [id, isClient]);

  const guardarEnServidor = async () => {
    try {
      const sheets = window.luckysheet.getluckysheetfile();
      const resp = await fetch(`/api/forms/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sheets, filename: nombreSugerido }),
      });
      if (!resp.ok) {
        const txt = await resp.text();
        throw new Error(txt || "Error al guardar en servidor");
      }
      setEstado("Guardado en lib/utils/forms");
      alert("Guardado en lib/utils/forms ✅");
    } catch (e: any) {
      console.error(e);
      setError(e?.message || "No se pudo guardar en el servidor.");
      setEstado("Error");
    }
  };

  // *** Exporta EDITADO con estilos + imágenes ***
  const descargarXlsx = async () => {
    try {
      const luckysheetfile = window.luckysheet.getluckysheetfile();
      await exportWithStylesAndImages(luckysheetfile, nombreSugerido);
    } catch (e) {
      console.error(e);
      alert("No se pudo exportar a .xlsx (estilos/imágenes).");
    }
  };

  const descargarOriginal = () => {
    try {
      window.open(`/api/forms/${id}?download=1`, "_blank");
    } catch (e) {
      console.error(e);
      alert("No se pudo descargar el Excel original.");
    }
  };

  if (!isClient) {
    return <div style={{ padding: 20, textAlign: "center" }}>Cargando editor...</div>;
  }

  return (
    <div
      id="luckysheet-wrapper"
      style={{
        transform: "none",
        WebkitTransform: "none",
        MozTransform: "none",
        msTransform: "none",
        zoom: 1,
        position: "relative",
        contain: "layout size style",
        background: "#fff",
        borderTop: "1px solid #e5e7eb",
      }}
    >
      <div
        style={{
          padding: 8,
          borderBottom: "1px solid #e5e7eb",
          display: "flex",
          gap: 8,
          alignItems: "center",
        }}
      >
        <strong>Formulario ID:</strong>
        <span style={{ opacity: 0.8 }}>{id}</span>
        <span style={{ marginLeft: "auto", opacity: 0.7 }}>{error ? "Error" : estado}</span>
      </div>

      <div style={{ padding: 8, display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button onClick={guardarEnServidor}>Guardar en servidor</button>
        <button onClick={descargarXlsx}>Descargar .xlsx (editado)</button>
        <button onClick={descargarOriginal}>Descargar .xlsx (original)</button>
      </div>

      {error ? (
        <div style={{ padding: 12, color: "#b91c1c" }}>{error}</div>
      ) : (
        <div
          id="luckysheet-container"
          style={{
            width: "100%",
            height: "88vh", // espacio para ver toolbar e info
            minHeight: "600px",
            position: "relative",
            overflow: "hidden",
            background: "#fff",
          }}
        />
      )}
    </div>
  );
}
