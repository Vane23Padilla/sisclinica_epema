"use strict";
import React, { useState } from "react";
import ExcelJS from "exceljs";

// Mapeo de campos a celdas específicas en el Excel
const CELL_MAPPING: Record<string, string> = {
  historiaClinica: "D6", // Historia Clínica Nro
  nombrePaciente: "D9", // Nombre y Apellido
  edad: "F9", // Edad
  cie10: "D10", // CIE 10
  alergias: "D11", // Antecedentes de Alergias
  rp: "D12", // Rp (puede necesitar múltiples celdas)
  recetaNumero: "F6", // Receta Nro
  indicaciones: "H8", // Indicaciones
  signosAlarma: "H30", // Signos de alarma
};

async function exportToExcel(formData: any) {
  const response = await fetch("/2.xlsx");
  const arrayBuffer = await response.arrayBuffer();

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(arrayBuffer);

  const worksheet = workbook.getWorksheet(1);

  // Llenar datos en celdas
  worksheet.getCell("D6").value = formData.historiaClinica;
  worksheet.getCell("D9").value = formData.nombrePaciente;
  worksheet.getCell("F9").value = formData.edad;
  worksheet.getCell("D10").value = formData.cie10;
  worksheet.getCell("D11").value = formData.alergias;
  worksheet.getCell("D12").value = formData.rp;
  worksheet.getCell("F6").value = formData.recetaNumero;
  worksheet.getCell("H8").value = formData.indicaciones;
  worksheet.getCell("H30").value = formData.signosAlarma;

  // 👉 El logo sí se conserva si ya estaba en la plantilla
  // pero también puedes agregarlo manualmente:
  // const logo = workbook.addImage({
  //   base64: myBase64Logo,
  //   extension: "png",
  // });
  // worksheet.addImage(logo, "A1:B3");

  // Descargar
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Receta_${formData.nombrePaciente || "paciente"}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
}
export default function FormularioPage() {
  const [formData, setFormData] = useState({
    historiaClinica: "",
    nombrePaciente: "",
    edad: "",
    cie10: "",
    alergias: "",
    rp: "",
    recetaNumero: "",
    indicaciones: "",
    signosAlarma: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await exportToExcel(formData);
  };

  return (
    <div className="container">
      <div className="header">
        <div className="company-info">
          EMPRESA PÚBLICA EMPRESA MUNICIPAL MERCADO
        </div>
        <div className="company-info">MAYORISTA AMBATO</div>
        <div className="address">
          Av. El Cóndor y tres Carabelas - Telf.: 03-2 406 349
        </div>
        <div className="section-title">ÁREA MEDICO ODONTOLÓGICO</div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="left-column">
            <div className="form-field">
              <label htmlFor="historiaClinica">Historia Clínica Nro.:</label>
              <input
                type="text"
                id="historiaClinica"
                name="historiaClinica"
                value={formData.historiaClinica}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label>Lugar y Fecha: Ambato,</label>
              <input type="date" />
            </div>

            <div className="section-title">DATOS DEL PACIENTE</div>

            <div className="form-field">
              <label htmlFor="nombrePaciente">Nombre y Apellido:</label>
              <input
                type="text"
                id="nombrePaciente"
                name="nombrePaciente"
                value={formData.nombrePaciente}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label htmlFor="edad">Edad:</label>
              <input
                type="text"
                id="edad"
                name="edad"
                value={formData.edad}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label htmlFor="cie10">CIE 10:</label>
              <input
                type="text"
                id="cie10"
                name="cie10"
                value={formData.cie10}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label htmlFor="alergias">Antecedentes de Alergias:</label>
              <textarea
                id="alergias"
                name="alergias"
                value={formData.alergias}
                onChange={handleChange}
              ></textarea>
            </div>

            <div className="form-field">
              <label htmlFor="rp">Rp</label>
              <textarea
                id="rp"
                name="rp"
                value={formData.rp}
                onChange={handleChange}
              ></textarea>
            </div>
          </div>

          <div className="right-column">
            <div className="form-field">
              <label htmlFor="recetaNumero">Receta Nro.:</label>
              <input
                type="text"
                id="recetaNumero"
                name="recetaNumero"
                value={formData.recetaNumero}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label>Lugar y Fecha: Ambato,</label>
              <input type="date" />
            </div>

            <div className="form-field">
              <label htmlFor="indicaciones">Indicaciones:</label>
              <textarea
                id="indicaciones"
                name="indicaciones"
                value={formData.indicaciones}
                onChange={handleChange}
              ></textarea>
            </div>

            <div className="form-field">
              <label htmlFor="signosAlarma">Signos de alarma:</label>
              <textarea
                id="signosAlarma"
                name="signosAlarma"
                value={formData.signosAlarma}
                onChange={handleChange}
              ></textarea>
            </div>
          </div>
        </div>

        <div className="form-grid">
          <div className="signature-area">Firma del Médico-Odontólogo</div>
          <div className="signature-area">Firma del Médico-Odontólogo</div>
        </div>

        <div className="button-container">
          <button type="submit" className="export-button">
            Exportar a Excel
          </button>
        </div>
      </form>

      <style jsx>{`
        .container {
          max-width: 1000px;
          margin: 0 auto;
          background-color: white;
          padding: 20px;
          box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
        }
        .header {
          text-align: center;
          margin-bottom: 20px;
        }
        .company-info {
          font-weight: bold;
          margin-bottom: 5px;
        }
        .address {
          margin-bottom: 15px;
        }
        .section-title {
          text-align: center;
          font-weight: bold;
          margin: 15px 0;
          border-bottom: 1px solid #ccc;
          padding-bottom: 5px;
        }
        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }
        .form-field {
          margin-bottom: 10px;
        }
        label {
          display: block;
          margin-bottom: 5px;
          font-weight: bold;
        }
        input,
        textarea {
          width: 100%;
          padding: 8px;
          border: 1px solid #ddd;
          border-radius: 4px;
          box-sizing: border-box;
        }
        textarea {
          min-height: 100px;
          resize: vertical;
        }
        .signature-area {
          border-top: 1px solid #ccc;
          padding-top: 10px;
          margin-top: 20px;
          text-align: center;
        }
        .button-container {
          text-align: center;
          margin: 20px 0;
        }
        .export-button {
          background-color: #4caf50;
          color: white;
          padding: 10px 20px;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 16px;
        }
        .export-button:hover {
          background-color: #45a049;
        }
        @media print {
          .button-container {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}
