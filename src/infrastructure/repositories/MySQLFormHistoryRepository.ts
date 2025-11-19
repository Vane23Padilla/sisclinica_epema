// src/infrastructure/repositories/MySQLFormHistoryRepository.ts
import { getPool } from "@/lib/db";
import {
  FormHistory,
  FormHistoryRepository,
} from "@/src/domain/entities/FormHistoryRepository";

import type { RowDataPacket } from "mysql2";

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

    // const params: any[] = [doctorId, patientId];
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
}
