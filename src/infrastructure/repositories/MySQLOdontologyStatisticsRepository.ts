import type { OdontologyStatisticsRepository } from "../../domain/repositories/OdontologyStatisticsRepository";
import type {
  OdontologyStatistics,
  TreatmentFrequency,
  ProcedureStats,
  AgeGroupStats,
} from "../../domain/entities/OdontologyStatistics";
import { getPool } from "@/lib/db";
import type { RowDataPacket } from "mysql2";

export class MySQLOdontologyStatisticsRepository
  implements OdontologyStatisticsRepository
{
  async getOdontologyStatistics(
    doctorId?: string
  ): Promise<OdontologyStatistics> {
    const [
      consultasDelMes,
      formulariosCompletados,
      pacientesActivos,
      tratamientosFrecuentes,
      procedimientosRealizados,
      pacientesPorEdad,
      formulariosMSP,
      crecimientoPacientes,
      crecimientoConsultas,
      crecimientoFormularios,
    ] = await Promise.all([
      this.getMonthlyConsultations(doctorId),
      this.getCompletedForms(doctorId),
      this.getActivePatients(doctorId),
      this.getFrequentTreatments(doctorId),
      this.getProceduresStats(doctorId),
      this.getAgeGroupStats(doctorId),
      this.getMSPFormsStats(doctorId),
      this.getPatientGrowthPercentage(doctorId),
      this.getConsultationGrowthPercentage(doctorId),
      this.getFormsGrowthPercentage(doctorId),
    ]);

    return {
      consultasDelMes,
      formulariosCompletados,
      pacientesActivos,
      tratamientosFrecuentes,
      procedimientosRealizados,
      pacientesPorEdad,
      formulariosMSP,
      crecimientoPacientes,
      crecimientoConsultas,
      crecimientoFormularios,
    };
  }

  async getMonthlyConsultations(doctorId?: string): Promise<number> {
    const pool = getPool();
    try {
      let query = `
      SELECT COUNT(*) as count 
      FROM medical_records mr
      JOIN users u ON mr.doctor_id = u.id
      WHERE u.especialidad = 'Odontología'
      AND MONTH(mr.fecha) = MONTH(CURRENT_DATE()) 
      AND YEAR(mr.fecha) = YEAR(CURRENT_DATE())
    `;

      const [rows] = await pool.query<RowDataPacket[]>(query);
      return rows[0]?.count || 0;
    } catch (error) {
      console.error("Error getting monthly odontology consultations:", error);
      return 0;
    }
  }

  async getCompletedForms(doctorId?: string): Promise<number> {
    const pool = getPool();
    try {
      let query = `
      SELECT COUNT(*) as count 
      FROM completed_forms cf
      JOIN msp_forms mf ON cf.msp_form_id = mf.id
      WHERE mf.especialidad = 'Odontología'
    `;

      const [rows] = await pool.query<RowDataPacket[]>(query);
      return rows[0]?.count || 0;
    } catch (error) {
      console.error("Error getting completed odontology forms:", error);
      return 0;
    }
  }

  async getActivePatients(doctorId?: string): Promise<number> {
    const pool = getPool();
    try {
      let query = `
         SELECT COUNT(DISTINCT p.id) as count
      FROM patients p
      JOIN medical_records mr ON p.id = mr.patient_id
      JOIN users u ON mr.doctor_id = u.id
      WHERE u.especialidad = 'Odontología'
    `;

      const [rows] = await pool.query<RowDataPacket[]>(query);
      return rows[0]?.count || 0;
    } catch (error) {
      console.error("Error getting active odontology patients:", error);
      return 0;
    }
  }

  async getFrequentTreatments(
    doctorId?: string
  ): Promise<TreatmentFrequency[]> {
    const pool = getPool();
    try {
      let query = `
      SELECT 
        mr.tratamiento as nombre, 
        COUNT(*) as casos 
      FROM medical_records mr
      JOIN users u ON mr.doctor_id = u.id
      WHERE u.especialidad = 'Odontología'
      AND mr.tratamiento IS NOT NULL 
      AND mr.tratamiento != ''
    `;
      query += ` GROUP BY mr.tratamiento ORDER BY casos DESC LIMIT 5`;

      const [rows] = await pool.query<RowDataPacket[]>(query);
      return rows.map((row) => ({
        nombre: row.nombre,
        casos: row.casos,
      }));
    } catch (error) {
      console.error("Error getting frequent odontology treatments:", error);
      return [];
    }
  }

  async getProceduresStats(doctorId?: string): Promise<ProcedureStats[]> {
    const pool = getPool();
    try {
      let query = `
      SELECT 
        LOWER(TRIM(SUBSTRING_INDEX(SUBSTRING_INDEX(mr.tratamiento, ',', n.n), ',', -1))) as procedimiento,
        COUNT(*) as cantidad
      FROM medical_records mr
      JOIN users doctor_user ON mr.doctor_id = doctor_user.id
      JOIN patients p ON mr.patient_id = p.id
      JOIN users patient_user ON p.user_id = patient_user.id
      JOIN (
        SELECT 1 n UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5
      ) n
      WHERE doctor_user.especialidad = 'Odontología'
      AND patient_user.activo = TRUE
      AND mr.tratamiento IS NOT NULL 
      AND mr.tratamiento != ''
      AND CHAR_LENGTH(mr.tratamiento) - CHAR_LENGTH(REPLACE(mr.tratamiento, ',', '')) >= n.n - 1
    `;

      if (doctorId) {
        query += ` AND mr.doctor_id = ?`;
      }

      query += ` 
      GROUP BY procedimiento 
      HAVING procedimiento != '' 
      ORDER BY cantidad DESC
      LIMIT 10
    `;

      const [rows] = doctorId
        ? await pool.query<RowDataPacket[]>(query, [doctorId])
        : await pool.query<RowDataPacket[]>(query);

      const total = rows.reduce(
        (sum: number, row: any) => sum + row.cantidad,
        0
      );

      return rows.map((row: any) => ({
        procedimiento: this.formatProcedureName(row.procedimiento),
        cantidad: row.cantidad,
        porcentaje: total > 0 ? (row.cantidad / total) * 100 : 0,
      }));
    } catch (error) {
      console.error("Error getting odontology procedures stats:", error);
      return [];
    }
  }

  private formatProcedureName(name: string): string {
    return name
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }

  async getAgeGroupStats(doctorId?: string): Promise<AgeGroupStats[]> {
    const pool = getPool();
    try {
      let query = `
      SELECT 
        CASE 
          WHEN TIMESTAMPDIFF(YEAR, patient_user.fecha_nacimiento, CURDATE()) < 18 THEN '0-17'
          WHEN TIMESTAMPDIFF(YEAR, patient_user.fecha_nacimiento, CURDATE()) BETWEEN 18 AND 35 THEN '18-35'
          WHEN TIMESTAMPDIFF(YEAR, patient_user.fecha_nacimiento, CURDATE()) BETWEEN 36 AND 55 THEN '36-55'
          ELSE '56+'
        END as grupo,
        COUNT(DISTINCT p.id) as cantidad
      FROM patients p
      JOIN users patient_user ON p.user_id = patient_user.id
      JOIN medical_records mr ON p.id = mr.patient_id
      JOIN users doctor_user ON mr.doctor_id = doctor_user.id
      WHERE doctor_user.especialidad = 'Odontología'
      AND patient_user.fecha_nacimiento IS NOT NULL
      AND patient_user.activo = TRUE
    `;

      if (doctorId) {
        query += ` AND mr.doctor_id = ?`;
      }

      query += ` GROUP BY grupo ORDER BY grupo`;

      const [rows] = doctorId
        ? await pool.query<RowDataPacket[]>(query, [doctorId])
        : await pool.query<RowDataPacket[]>(query);

      const total = rows.reduce(
        (sum: number, row: any) => sum + row.cantidad,
        0
      );

      return rows.map((row: any) => ({
        grupo: row.grupo,
        cantidad: row.cantidad,
        porcentaje: total > 0 ? (row.cantidad / total) * 100 : 0,
      }));
    } catch (error) {
      console.error("Error getting odontology age group stats:", error);
      return [];
    }
  }

  async getPatientGrowthPercentage(doctorId?: string): Promise<number> {
    const pool = getPool();
    try {
      let query = `
      SELECT 
        SUM(CASE WHEN MONTH(p.created_at) = MONTH(CURRENT_DATE()) 
                 AND YEAR(p.created_at) = YEAR(CURRENT_DATE()) THEN 1 ELSE 0 END) as actual,
        SUM(CASE WHEN MONTH(p.created_at) = MONTH(DATE_SUB(CURRENT_DATE(), INTERVAL 1 MONTH)) 
                 AND YEAR(p.created_at) = YEAR(DATE_SUB(CURRENT_DATE(), INTERVAL 1 MONTH)) THEN 1 ELSE 0 END) as anterior
      FROM patients p
      JOIN users patient_user ON p.user_id = patient_user.id
      JOIN medical_records mr ON p.id = mr.patient_id
      JOIN users doctor_user ON mr.doctor_id = doctor_user.id
      WHERE doctor_user.especialidad = 'Odontología'
      AND patient_user.activo = TRUE
    `;

      if (doctorId) {
        query += ` AND mr.doctor_id = ?`;
      }

      const [rows] = doctorId
        ? await pool.query<RowDataPacket[]>(query, [doctorId])
        : await pool.query<RowDataPacket[]>(query);

      const actual = rows[0]?.actual || 0;
      const anterior = rows[0]?.anterior || 0;

      if (anterior === 0) return actual > 0 ? 100 : 0;
      return ((actual - anterior) / anterior) * 100;
    } catch (error) {
      console.error(
        "Error calculating odontology patient growth percentage:",
        error
      );
      return 0;
    }
  }

  // Método adicional para obtener estadísticas de formularios MSP específicos
  async getMSPFormsStats(doctorId?: string): Promise<any[]> {
    const pool = getPool();
    try {
      let query = `
      SELECT 
        mf.codigo,
        mf.nombre,
        COUNT(cf.id) as completados,
        COUNT(DISTINCT cf.patient_id) as pacientes_unicos
      FROM msp_forms mf
      LEFT JOIN completed_forms cf ON mf.id = cf.msp_form_id
      LEFT JOIN users doctor_user ON cf.doctor_id = doctor_user.id
      LEFT JOIN patients p ON cf.patient_id = p.id
      LEFT JOIN users patient_user ON p.user_id = patient_user.id
      WHERE mf.especialidad = 'Odontología'
      AND mf.activo = TRUE
      AND (patient_user.activo = TRUE OR patient_user.activo IS NULL)
    `;

      if (doctorId) {
        query += ` AND cf.doctor_id = ?`;
      }

      query += ` GROUP BY mf.id, mf.codigo, mf.nombre ORDER BY completados DESC`;

      const [rows] = doctorId
        ? await pool.query<RowDataPacket[]>(query, [doctorId])
        : await pool.query<RowDataPacket[]>(query);

      return rows.map((row: any) => ({
        codigo: row.codigo,
        nombre: row.nombre,
        completados: row.completados,
        pacientesUnicos: row.pacientes_unicos,
      }));
    } catch (error) {
      console.error("Error getting MSP forms stats:", error);
      return [];
    }
  }

  async getConsultationGrowthPercentage(doctorId?: string): Promise<number> {
    const pool = getPool();
    try {
      let query = `
      SELECT 
        COUNT(CASE WHEN MONTH(mr.fecha) = MONTH(CURRENT_DATE()) 
                   AND YEAR(mr.fecha) = YEAR(CURRENT_DATE()) THEN 1 END) as actual,
        COUNT(CASE WHEN MONTH(mr.fecha) = MONTH(DATE_SUB(CURRENT_DATE(), INTERVAL 1 MONTH)) 
                   AND YEAR(mr.fecha) = YEAR(DATE_SUB(CURRENT_DATE(), INTERVAL 1 MONTH)) THEN 1 END) as anterior
      FROM medical_records mr
      JOIN users doctor_user ON mr.doctor_id = doctor_user.id
      JOIN patients p ON mr.patient_id = p.id
      JOIN users patient_user ON p.user_id = patient_user.id
      WHERE doctor_user.especialidad = 'Odontología'
      AND patient_user.activo = TRUE
    `;

      if (doctorId) {
        query += ` AND mr.doctor_id = ?`;
      }

      const [rows] = doctorId
        ? await pool.query<RowDataPacket[]>(query, [doctorId])
        : await pool.query<RowDataPacket[]>(query);

      const actual = rows[0]?.actual || 0;
      const anterior = rows[0]?.anterior || 0;

      if (anterior === 0) return actual > 0 ? 100 : 0;
      return Number((((actual - anterior) / anterior) * 100).toFixed(1));
    } catch (error) {
      console.error("Error getting consultation growth percentage:", error);
      return 0;
    }
  }

  async getFormsGrowthPercentage(doctorId?: string): Promise<number> {
    const pool = getPool();
    try {
      let query = `
      SELECT 
        COUNT(CASE WHEN MONTH(cf.created_at) = MONTH(CURRENT_DATE()) 
                   AND YEAR(cf.created_at) = YEAR(CURRENT_DATE()) THEN 1 END) as actual,
        COUNT(CASE WHEN MONTH(cf.created_at) = MONTH(DATE_SUB(CURRENT_DATE(), INTERVAL 1 MONTH)) 
                   AND YEAR(cf.created_at) = YEAR(DATE_SUB(CURRENT_DATE(), INTERVAL 1 MONTH)) THEN 1 END) as anterior
      FROM completed_forms cf
      JOIN msp_forms mf ON cf.msp_form_id = mf.id
      JOIN users u ON cf.doctor_id = u.id
      WHERE u.especialidad = 'Odontología'
      AND mf.especialidad = 'Odontología'
    `;

      if (doctorId) {
        query += ` AND cf.doctor_id = ?`;
      }

      const [rows] = doctorId
        ? await pool.query<RowDataPacket[]>(query, [doctorId])
        : await pool.query<RowDataPacket[]>(query);

      const actual = rows[0]?.actual || 0;
      const anterior = rows[0]?.anterior || 0;

      if (anterior === 0) return actual > 0 ? 100 : 0;
      return Number((((actual - anterior) / anterior) * 100).toFixed(1));
    } catch (error) {
      console.error("Error getting forms growth percentage:", error);
      return 0;
    }
  }
}
