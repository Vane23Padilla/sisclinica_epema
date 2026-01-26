// src/infrastructure/repositories/MySQLFormHistoryRepository.ts
import { getPool } from "@/lib/db";
import {
  FormHistory,
  FormHistoryRepository,
} from "@/src/domain/entities/FormHistoryRepository";

import type { RowDataPacket, ResultSetHeader } from "mysql2"; // 👈 Agregar ResultSetHeader

export class MySQLFormHistoryRepository implements FormHistoryRepository {
  async findByDoctorAndPatient(
    doctorId: string,
    patientId: string,
    formCode: string = "all",
    formType: string = "all",
  ): Promise<FormHistory[]> {

    const pool = getPool();
    let query = `
        SELECT 
        cf.id,
        cf.msp_form_id as mspFormId,
        mf.codigo as formCode,
        mf.nombre as formName,
        mf.especialidad as especialidad,
        mf.tipo as formType,
        mf.template_url as templateUrl,
        mf.activo as activo,
        mf.created_at as formCreatedAt,
        cf.doctor_id as doctorId,
        CONCAT(d.nombres, ' ', d.apellidos) as doctorName,
        cf.patient_id as patientId,
        CONCAT(pu.nombres, ' ', pu.apellidos) as patientName,
        cf.created_at as completionDate,
        cf.data,
        cf.file_url as fileUrl
      FROM completed_forms cf
      INNER JOIN msp_forms mf ON cf.msp_form_id = mf.id
      INNER JOIN users d ON cf.doctor_id = d.id
      INNER JOIN patients p ON cf.patient_id = p.id
      INNER JOIN users pu ON p.user_id = pu.id
      WHERE  cf.patient_id = ?
    `;

    const params: any[] = [patientId];

    if (formType !== "all") {
      query += " AND mf.tipo = ?"; 
      params.push(formType);
    }

    if (formCode !== "all") {
      query += " AND mf.codigo = ?"; 
      params.push(formCode);
    }

    query += " ORDER BY cf.created_at DESC";

    const [rows] = await pool.query<RowDataPacket[]>(query, params);

    return rows.map((row) => ({
      id: row.id,
      mspFormId: row.mspFormId,
      formCode: row.formCode,
      formType: row.formType,
      formName: row.formName,
      especialidad: row.especialidad,
      templateUrl: row.templateUrl || undefined,
      activo: Boolean(row.activo),
      createdAt: new Date(row.formCreatedAt),
      doctorId: row.doctorId,
      doctorName: row.doctorName,
      patientId: row.patientId,
      patientName: row.patientName,
      completionDate: new Date(row.completionDate),
      fileUrl: row.fileUrl || undefined,
      data: typeof row.data === "string" ? JSON.parse(row.data) : row.data,
    }));
  }

  // 👇 AGREGAR ESTE MÉTODO: Buscar formulario por ID
  async findById(formId: string): Promise<FormHistory | null> {
    const pool = getPool();
    
    const query = `
      SELECT 
        cf.id,
        cf.msp_form_id as mspFormId,
        mf.codigo as formCode,
        mf.nombre as formName,
        mf.especialidad as especialidad,
        mf.tipo as formType,
        mf.template_url as templateUrl,
        mf.activo as activo,
        mf.created_at as formCreatedAt,
        cf.doctor_id as doctorId,
        CONCAT(d.nombres, ' ', d.apellidos) as doctorName,
        cf.patient_id as patientId,
        CONCAT(pu.nombres, ' ', pu.apellidos) as patientName,
        cf.created_at as completionDate,
        cf.data,
        cf.file_url as fileUrl
      FROM completed_forms cf
      INNER JOIN msp_forms mf ON cf.msp_form_id = mf.id
      INNER JOIN users d ON cf.doctor_id = d.id
      INNER JOIN patients p ON cf.patient_id = p.id
      INNER JOIN users pu ON p.user_id = pu.id
      WHERE cf.id = ?
    `;

    const [rows] = await pool.query<RowDataPacket[]>(query, [formId]);

    if (rows.length === 0) return null;

    const row = rows[0];
    return {
      id: row.id,
      mspFormId: row.mspFormId,
      formCode: row.formCode,
      formType: row.formType,
      formName: row.formName,
      especialidad: row.especialidad,
      templateUrl: row.templateUrl || undefined,
      activo: Boolean(row.activo),
      createdAt: new Date(row.formCreatedAt),
      doctorId: row.doctorId,
      doctorName: row.doctorName,
      patientId: row.patientId,
      patientName: row.patientName,
      completionDate: new Date(row.completionDate),
      fileUrl: row.fileUrl || undefined,
      data: typeof row.data === "string" ? JSON.parse(row.data) : row.data,
    };
  }

  // 👇 AGREGAR ESTE MÉTODO: Eliminar formulario
  async delete(formId: string): Promise<void> {
    const pool = getPool();
    
    // Verificar que el formulario existe
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM completed_forms WHERE id = ?',
      [formId]
    );

    if (rows.length === 0) {
      throw new Error("Formulario no encontrado");
    }

    // Eliminar el formulario de la tabla "completed_forms"
    const [result] = await pool.query<ResultSetHeader>(
      'DELETE FROM completed_forms WHERE id = ?',
      [formId]
    );

    if (result.affectedRows === 0) {
      throw new Error("No se pudo eliminar el formulario");
    }
  }
}