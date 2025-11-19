import { getPool } from "@/lib/db";
import {
  DiagnosticFrequency,
  EspecialidadStats,
  MedicalStatistics,
  TreatmentFrequency,
} from "@/src/domain/entities/MedicalStatistics";
import { MedicalStatisticsRepository } from "@/src/domain/repositories/MedicalStatisticsRepository";
import type { RowDataPacket } from "mysql2";

export class MySQLMedicalStatisticsRepository implements MedicalStatisticsRepository {
  async getStatistics(): Promise<MedicalStatistics> {
    const [
      totalMedicos,
      medicosActivos,
      totalPacientes,
      pacientesActivos,
      consultasDelMes,
      formulariosCompletados,
      diagnosticosFrecuentes,
      tratamientosFrecuentes,
      especialidades,
      crecimientoPacientes,
      crecimientoConsultas,
      crecimientoFormularios,
    ] = await Promise.all([
      this.getTotalDoctors(),
      this.getActiveDoctors(),
      this.getTotalPatients(),
      this.getActivePatients(),
      this.getMonthlyConsultations(),
      this.getCompletedForms(),
      this.getFrequentDiagnostics(),
      this.getFrequentTreatments(),
      this.getSpecialtiesDistribution(),
      this.getPatientGrowthPercentage(),
      this.getConsultationGrowthPercentage(),
      this.getFormsGrowthPercentage(),
    ]);

    return {
      totalMedicos,
      medicosActivos,
      totalPacientes,
      pacientesActivos,
      consultasDelMes,
      formulariosCompletados,
      diagnosticosFrecuentes,
      tratamientosFrecuentes,
      especialidades,
      crecimientoPacientes,
      crecimientoConsultas,
      crecimientoFormularios,
    };
  }

  async getRealTimeUpdates(): Promise<Partial<MedicalStatistics>> {
    const [consultasDelMes, formulariosCompletados] = await Promise.all([
      this.getMonthlyConsultations(),
      this.getCompletedForms(),
    ]);

    return {
      consultasDelMes,
      formulariosCompletados,
    };
  }

  // Implementaciones de los métodos auxiliares...
  async getTotalDoctors(): Promise<number> {
    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT COUNT(*) as count FROM users WHERE tipo = 'doctor'"
    );
    return rows[0]?.count || 0;
  }

  async getActiveDoctors(): Promise<number> {
    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT COUNT(*) as count FROM users WHERE tipo = 'doctor' AND activo = TRUE"
    );
    return rows[0]?.count || 0;
  }

  async getTotalPatients(): Promise<number> {
    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT COUNT(*) as count FROM patients"
    );
    return rows[0]?.count || 0;
  }

  async getActivePatients(): Promise<number> {
    const pool = getPool();
    try {
      const [rows] = await pool.query<RowDataPacket[]>(`
      SELECT COUNT(DISTINCT p.id) as count
      FROM patients p
      JOIN medical_records mr ON p.id = mr.patient_id
      JOIN users u ON mr.doctor_id = u.id
      WHERE u.especialidad = 'Medicina General'
    `);
      return rows[0]?.count || 0;
    } catch (error) {
      console.error("Error getting active medical patients:", error);
      return 0;
    }
  }

  async getMonthlyConsultations(): Promise<number> {
    const pool = getPool();
    try {
      const [rows] = await pool.query<RowDataPacket[]>(`
      SELECT COUNT(*) as count 
      FROM medical_records mr
      JOIN users u ON mr.doctor_id = u.id
      WHERE u.especialidad = 'Medicina General'
      AND MONTH(mr.fecha) = MONTH(CURRENT_DATE()) 
      AND YEAR(mr.fecha) = YEAR(CURRENT_DATE())
    `);
      return rows[0]?.count || 0;
    } catch (error) {
      console.error("Error getting monthly medical consultations:", error);
      return 0;
    }
  }

  async getCompletedForms(): Promise<number> {
    const pool = getPool();
    try {
      const [rows] = await pool.query<RowDataPacket[]>(`
      SELECT COUNT(*) as count 
      FROM completed_forms cf
      JOIN msp_forms mf ON cf.msp_form_id = mf.id
      WHERE mf.especialidad = 'Medicina General'
    `);
      return rows[0]?.count || 0;
    } catch (error) {
      console.error("Error getting completed medical forms:", error);
      return 0;
    }
  }

  async getFrequentDiagnostics(): Promise<DiagnosticFrequency[]> {
    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT diagnostico as nombre, COUNT(*) as casos 
       FROM medical_records 
       WHERE diagnostico IS NOT NULL AND diagnostico != ''
       GROUP BY diagnostico ORDER BY casos DESC LIMIT 5`
    );

    return rows.map((row) => ({
      nombre: row.nombre,
      casos: row.casos,
    }));
  }

  async getFrequentTreatments(): Promise<TreatmentFrequency[]> {
    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT tratamiento as nombre, COUNT(*) as casos 
       FROM medical_records 
       WHERE tratamiento IS NOT NULL AND tratamiento != ''
       GROUP BY tratamiento ORDER BY casos DESC LIMIT 5`
    );

    return rows.map((row) => ({
      nombre: row.nombre,
      casos: row.casos,
    }));
  }

  async getSpecialtiesDistribution(): Promise<EspecialidadStats[]> {
    const pool = getPool();

    const [doctorsBySpecialty] = await pool.query<RowDataPacket[]>(`
      SELECT especialidad as nombre, COUNT(*) as medicos 
      FROM users 
      WHERE tipo = 'doctor' AND activo = TRUE 
      GROUP BY especialidad
    `);

    const [consultationsBySpecialty] = await pool.query<RowDataPacket[]>(`
      SELECT u.especialidad as nombre, COUNT(mr.id) as consultas
      FROM medical_records mr
      JOIN users u ON mr.doctor_id = u.id
      WHERE u.tipo = 'doctor'
      GROUP BY u.especialidad
    `);

    const specialtiesMap = new Map<string, EspecialidadStats>();

    doctorsBySpecialty.forEach((item: any) => {
      specialtiesMap.set(item.nombre, {
        nombre: item.nombre,
        medicos: item.medicos,
        consultas: 0,
      });
    });

    consultationsBySpecialty.forEach((item: any) => {
      if (specialtiesMap.has(item.nombre)) {
        specialtiesMap.get(item.nombre)!.consultas = item.consultas;
      } else {
        specialtiesMap.set(item.nombre, {
          nombre: item.nombre,
          medicos: 0,
          consultas: item.consultas,
        });
      }
    });

    return Array.from(specialtiesMap.values());
  }

  async getPatientGrowthPercentage(): Promise<number> {
    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>(`
      SELECT 
        SUM(CASE WHEN MONTH(created_at) = MONTH(CURRENT_DATE()) 
                 AND YEAR(created_at) = YEAR(CURRENT_DATE()) THEN 1 ELSE 0 END) as actual,
        SUM(CASE WHEN MONTH(created_at) = MONTH(DATE_SUB(CURRENT_DATE(), INTERVAL 1 MONTH)) 
                 AND YEAR(created_at) = YEAR(DATE_SUB(CURRENT_DATE(), INTERVAL 1 MONTH)) THEN 1 ELSE 0 END) as anterior
      FROM patients
    `);

    const actual = rows[0]?.actual || 0;
    const anterior = rows[0]?.anterior || 0;

    if (anterior === 0) return 100;
    return ((actual - anterior) / anterior) * 100;
  }

  async getConsultationGrowthPercentage(): Promise<number> {
    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>(`
      SELECT 
        COUNT(CASE WHEN MONTH(fecha) = MONTH(CURRENT_DATE()) 
                   AND YEAR(fecha) = YEAR(CURRENT_DATE()) THEN 1 END) as actual,
        COUNT(CASE WHEN MONTH(fecha) = MONTH(DATE_SUB(CURRENT_DATE(), INTERVAL 1 MONTH)) 
                   AND YEAR(fecha) = YEAR(DATE_SUB(CURRENT_DATE(), INTERVAL 1 MONTH)) THEN 1 END) as anterior
      FROM medical_records
    `);

    const actual = rows[0]?.actual || 0;
    const anterior = rows[0]?.anterior || 0;

    if (anterior === 0) return actual > 0 ? 100 : 0;
    return Number((((actual - anterior) / anterior) * 100).toFixed(1));
  }

  async getFormsGrowthPercentage(): Promise<number> {
    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>(`
      SELECT 
        COUNT(CASE WHEN MONTH(created_at) = MONTH(CURRENT_DATE()) 
                   AND YEAR(created_at) = YEAR(CURRENT_DATE()) THEN 1 END) as actual,
        COUNT(CASE WHEN MONTH(created_at) = MONTH(DATE_SUB(CURRENT_DATE(), INTERVAL 1 MONTH)) 
                   AND YEAR(created_at) = YEAR(DATE_SUB(CURRENT_DATE(), INTERVAL 1 MONTH)) THEN 1 END) as anterior
      FROM completed_forms
    `);

    const actual = rows[0]?.actual || 0;
    const anterior = rows[0]?.anterior || 0;

    if (anterior === 0) return actual > 0 ? 100 : 0;
    return Number((((actual - anterior) / anterior) * 100).toFixed(1));
  }
}
