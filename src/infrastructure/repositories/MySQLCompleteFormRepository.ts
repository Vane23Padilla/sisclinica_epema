import { getPool } from "@/lib/db";
import {
  CompleteForm,
  CreateCompleteFormData,
} from "@/src/domain/entities/CompleteForm";
import { CompleteFormRepository } from "@/src/domain/repositories/CompleteForm";
import { MspFormRepository } from "@/src/domain/repositories/MspFormRepository";
import { RowDataPacket } from "mysql2";
import { v4 as uuidv4 } from "uuid";
import { MySQLMspFormRepository } from "./MySQLMspFormRepository";
import { MySQLMedicalAlertRepository } from "./MySQLMedicalAlertRepository";
import { VitalSigns, evaluarSignosVitales } from "@/src/utils/alerts";

function mapCompleteForm(row: RowDataPacket): CompleteForm {
  return {
    id: row.id,
    msp_form_id: row.msp_form_id,
    patient_id: row.patient_id,
    doctor_id: row.doctor_id,
    data: row.data,
    file_url: row.file_url,
  };
}

export class MySQLCompleteFormRepository implements CompleteFormRepository {
  async findAll(): Promise<CompleteForm[]> {
    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM completed_forms"
    );
    if (rows.length === 0) {
      return [];
    }
    return rows.map((row) => mapCompleteForm(row));
  }

  async findById(id: string): Promise<CompleteForm | null> {
    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM completed_forms WHERE id = ?",
      [id]
    );
    if (rows.length === 0) {
      return null;
    }
    return mapCompleteForm(rows[0]);
  }

  async findByDoctorIdPatientIdMspFormId(
    doctorId: string,
    patientId: string,
    mspFormId: string
  ): Promise<CompleteForm | null> {
    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM completed_forms WHERE doctor_id = ? AND patient_id = ? AND msp_form_id = ?",
      [doctorId, patientId, mspFormId]
    );
    if (rows.length === 0) {
      return null;
    }
    return mapCompleteForm(rows[0]);
  }

  async create(data: CreateCompleteFormData): Promise<CompleteForm> {
    const pool = getPool();
    const id = uuidv4();

    const [result] = await pool.query(
      `INSERT INTO completed_forms (id,  msp_form_id, patient_id, doctor_id, data, file_url) VALUES (?, ?, ?, ?, ?, ?)`,
      [
        id,
        data.msp_form_id,
        data.patient_id,
        data.doctor_id,
        JSON.stringify(data.data),
        data.file_url,
      ]
    );

    const createdCompleteForm = await this.findById(id);
    if (!createdCompleteForm) {
      throw new Error("Error al crear el formulario completo");
    }
    const mspFormRepository = new MySQLMspFormRepository();
    const medicalAlertRepository = new MySQLMedicalAlertRepository();
    const mspForm = await mspFormRepository.findById(data.msp_form_id);
    if (!mspForm) {
      throw new Error("Formulario MSP no encontrado");
    }

    if (mspForm.tipo === "general" && mspForm.codigo === "MSP-008") {
      const parsedData =
        typeof data.data === "string" ? JSON.parse(data.data) : data.data;
      const signosVitales: VitalSigns = {
        ta: parsedData["ta"],
        fc: parsedData["fc"],
        fr: parsedData["fr"],
        tb: parsedData["tb"],
        tax: parsedData["tax"],
        peso: parsedData["peso"],
        talla: parsedData["talla"],
      };

      const alerts = evaluarSignosVitales(signosVitales);
      if (alerts.length > 0) {
        const alertsData = alerts.map((alert) => ({
          patient_id: data.patient_id,
          tipo: alert.tipo,
          descripcion: alert.descripcion,
          activa: true,
        }));
        await medicalAlertRepository.createMany(alertsData);
      }
    }
    return createdCompleteForm;
  }

  async update(id: string, data: Partial<CompleteForm>): Promise<CompleteForm> {
    const pool = getPool();
    const completeFormExists = await this.findById(id);
    if (!completeFormExists) {
      throw new Error("Formulario completo no encontrado");
    }
    const [result] = await pool.query(
      `UPDATE completed_forms SET  msp_form_id = ?, patient_id = ?, doctor_id = ?, data = ?, file_url = ? WHERE id = ?`,
      [
        data.msp_form_id,
        data.patient_id,
        data.doctor_id,
        JSON.stringify(data.data),
        data.file_url,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      throw new Error("Error al actualizar el formulario completo");
    }

    const updatedCompleteForm = await this.findById(id);
    if (!updatedCompleteForm) {
      throw new Error("Error al crear el formulario completo");
    }

    const mspFormRepository = new MySQLMspFormRepository();
    const medicalAlertRepository = new MySQLMedicalAlertRepository();
    const mspForm = await mspFormRepository.findById(data.msp_form_id || "");
    if (!mspForm) {
      throw new Error("Formulario MSP no encontrado");
    }

    if (mspForm.tipo === "general" && mspForm.codigo === "MSP-008") {
      const parsedData =
        typeof data.data === "string" ? JSON.parse(data.data) : data.data;
      const signosVitales: VitalSigns = {
        ta: parsedData["ta"],
        fc: parsedData["fc"],
        fr: parsedData["fr"],
        tb: parsedData["tb"],
        tax: parsedData["tax"],
        peso: parsedData["peso"],
        talla: parsedData["talla"],
      };

      const alerts = evaluarSignosVitales(signosVitales);
      if (alerts.length > 0) {
        const alertsData = alerts.map((alert) => ({
          patient_id: data.patient_id,
          tipo: alert.tipo,
          descripcion: alert.descripcion,
          activa: true,
        }));
        await medicalAlertRepository.createMany(alertsData);
      }
    }

    return updatedCompleteForm;
  }

  async delete(id: string): Promise<void> {
    throw new Error("Method not implemented.");
  }
}
