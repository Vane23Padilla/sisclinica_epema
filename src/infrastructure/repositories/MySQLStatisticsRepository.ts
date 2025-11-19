// src/infrastructure/repositories/MySQLStatisticsRepository.ts
import type { StatisticsRepository } from "../../domain/repositories/StatisticsRepository";
import type {
  Statistics,
  DiagnosticFrequency,
  TreatmentFrequency,
  EspecialidadStats,
  AlertFrequency,
  FrequentPatientAge,
  PatientAlertsFrequency,
  FrequentCompletedForms,
  ConsultasGrowthPercentage,
  FrequentGender,
} from "../../domain/entities/Statistics";
import { getPool } from "@/lib/db";
import type { RowDataPacket } from "mysql2";

export class MySQLStatisticsRepository implements StatisticsRepository {
  async getStatistics(
    tipo?: string,
    especialidad?: string
  ): Promise<Statistics> {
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
      alertasFrecuentes,
      pacientesPorEdad,
      pacientesConAlertas,
      formulariosCompletadosFrecuentes,
      consultasGrowthPercentage,
      generosFrecuencia,
    ] = await Promise.all([
      this.getTotalDoctors(tipo, especialidad),
      this.getActiveDoctors(tipo, especialidad),
      this.getTotalPatients(tipo, especialidad),
      this.getActivePatients(tipo, especialidad),
      this.getMonthlyConsultations(tipo, especialidad),
      this.getCompletedForms(tipo, especialidad),
      this.getFrequentDiagnostics(tipo, especialidad),
      this.getFrequentTreatments(tipo, especialidad),
      this.getSpecialtiesDistribution(tipo, especialidad),
      this.getFrequentAlerts(tipo, especialidad),
      this.getFrequentPatientAge(tipo, especialidad),
      this.getFrequentPatientAlerts(tipo, especialidad),
      this.getFrequentCompletedForms(tipo, especialidad),
      this.getPatientGrowthPercentage(tipo, especialidad),
      this.getFrequentGender(tipo, especialidad),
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
      alertasFrecuentes,
      pacientesPorEdad,
      pacientesConAlertas,
      formulariosCompletadosFrecuentes,
      consultasGrowthPercentage,
      generosFrecuencia,
    };
  }

  async getTotalDoctors(tipo?: string, especialidad?: string): Promise<number> {
    const pool = getPool();
    const params: any[] = [];
    let especialidadQuery = ``;
    if (especialidad !== "") {
      especialidadQuery = `AND especialidad = ?`;
      params.push(especialidad);
    }
    try {
      let query = `SELECT COUNT(*) as count FROM users WHERE tipo = 'doctor' ${especialidadQuery}`;
      const [rows] = await pool.query<RowDataPacket[]>(query, params);
      return rows[0]?.count || 0;
    } catch (error) {
      console.error("Error getting total doctors:", error);
      return 0;
    }
  }

  async getActiveDoctors(
    tipo?: string,
    especialidad?: string
  ): Promise<number> {
    const pool = getPool();
    try {
      let params: any[] = [];
      let especialidadQuery = ``;
      if (especialidad !== "") {
        especialidadQuery = `AND especialidad = ?`;
        params.push(especialidad);
      }

      let query = `SELECT COUNT(*) as count FROM users WHERE tipo = 'doctor' AND activo = TRUE ${especialidadQuery}`;
      const [rows] = await pool.query<RowDataPacket[]>(query, params);
      return rows[0]?.count || 0;
    } catch (error) {
      console.error("Error getting active doctors:", error);
      return 0;
    }
  }

  async getTotalPatients(
    tipo?: string,
    especialidad?: string
  ): Promise<number> {
    const pool = getPool();
    try {
      let tipoQuery = ``;
      let params: any[] = [];
      if (tipo !== "") {
        tipoQuery = `AND tipo_paciente = ?`;
        params.push(tipo);
      }
      let query = `SELECT COUNT(*) as count FROM patients WHERE 1 = 1 ${tipoQuery}`;
      const [rows] = await pool.query<RowDataPacket[]>(query, params);
      return rows[0]?.count || 0;
    } catch (error) {
      console.error("Error getting total patients:", error);
      return 0;
    }
  }

  async getActivePatients(
    tipo?: string,
    especialidad?: string
  ): Promise<number> {
    const pool = getPool();
    try {
      let tipoQuery = ``;
      let params: any[] = [];
      if (tipo !== "") {
        tipoQuery = `AND p.tipo_paciente = ?`;
        params.push(tipo);
      }
      let query = `SELECT COUNT(*) as count FROM patients p
      INNER JOIN users u ON p.user_id = u.id
      WHERE u.activo = TRUE 
      ${tipoQuery}`;

      const [rows] = await pool.query<RowDataPacket[]>(query, params);

      return rows[0]?.count || 0;
    } catch (error) {
      console.error("Error getting active patients:", error);
      return 0;
    }
  }

  async getMonthlyConsultations(
    tipo?: string,
    especialidad?: string
  ): Promise<number> {
    const pool = getPool();
    try {
      let especialidadQuery = ``;
      let params: any[] = [];
      if (especialidad !== "") {
        especialidadQuery = `AND mf.especialidad = ?`;
        params.push(especialidad);
      }
      let query = `SELECT COUNT(*) as count FROM completed_forms cf  
      JOIN msp_forms mf ON mf.id = cf.msp_form_id
      WHERE MONTH(cf.created_at) = MONTH(CURRENT_DATE()) 
      AND YEAR(cf.created_at) = YEAR(CURRENT_DATE()) 
      ${especialidadQuery}`;
      const [rows] = await pool.query<RowDataPacket[]>(query, params);
      return rows[0]?.count || 0;
    } catch (error) {
      console.error("Error getting monthly consultations:", error);
      return 0;
    }
  }

  async getCompletedForms(
    tipo?: string,
    especialidad?: string
  ): Promise<number> {
    const pool = getPool();
    try {
      let especialidadQuery = ``;
      let params: any[] = [];
      let joinEspecialidad = ``;
      if (especialidad !== "") {
        joinEspecialidad = `JOIN msp_forms mf ON mf.id = cf.msp_form_id`;
        especialidadQuery = `AND mf.especialidad = ?`;
        params.push(especialidad);
      }

      let query = `SELECT COUNT(*) as count FROM completed_forms cf 
      ${joinEspecialidad} 
      WHERE 1 = 1 
      ${especialidadQuery}`;
      const [rows] = await pool.query<RowDataPacket[]>(query, params);
      return rows[0]?.count || 0;
    } catch (error) {
      console.error("Error getting completed forms:", error);
      return 0;
    }
  }

  async getFrequentDiagnostics(
    tipo?: string,
    especialidad?: string
  ): Promise<DiagnosticFrequency[]> {
    const pool = getPool();
    try {
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT 
          diagnostico as nombre, 
          COUNT(*) as casos 
         FROM medical_records 
         WHERE diagnostico IS NOT NULL 
         AND diagnostico != ''
         GROUP BY diagnostico 
         ORDER BY casos DESC 
         LIMIT 5`
      );

      return rows.map((row) => ({
        nombre: row.nombre,
        casos: row.casos,
      }));
    } catch (error) {
      console.error("Error getting frequent diagnostics:", error);
      return [];
    }
  }

  async getFrequentTreatments(
    tipo?: string,
    especialidad?: string
  ): Promise<TreatmentFrequency[]> {
    const pool = getPool();
    try {
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT 
          tratamiento as nombre, 
          COUNT(*) as casos 
         FROM medical_records 
         WHERE tratamiento IS NOT NULL 
         AND tratamiento != ''
         GROUP BY tratamiento 
         ORDER BY casos DESC 
         LIMIT 5`
      );

      return rows.map((row) => ({
        nombre: row.nombre,
        casos: row.casos,
      }));
    } catch (error) {
      console.error("Error getting frequent treatments:", error);
      return [];
    }
  }

  async getSpecialtiesDistribution(
    tipo?: string,
    especialidad?: string
  ): Promise<EspecialidadStats[]> {
    const pool = getPool();
    try {
      // Obtener médicos por especialidad
      const [doctorsBySpecialty] = await pool.query<RowDataPacket[]>(`
        SELECT especialidad as nombre, COUNT(*) as medicos 
        FROM users 
        WHERE tipo = 'doctor' AND activo = TRUE 
        GROUP BY especialidad
      `);

      // Obtener consultas por especialidad
      const [consultationsBySpecialty] = await pool.query<RowDataPacket[]>(`
        SELECT u.especialidad as nombre, COUNT(mr.id) as consultas
        FROM medical_records mr
        JOIN users u ON mr.doctor_id = u.id
        WHERE u.tipo = 'doctor'
        GROUP BY u.especialidad
      `);

      // Combinar resultados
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
    } catch (error) {
      console.error("Error getting specialties distribution:", error);
      return [];
    }
  }

  async getPatientGrowthPercentage(
    tipo?: string,
    especialidad?: string
  ): Promise<ConsultasGrowthPercentage> {
    const pool = getPool();
    try {
      let params: any[] = [];
      let tipoQuery = ``;
      if (tipo !== "") {
        tipoQuery = `AND tipo_paciente = ?`;
        params.push(tipo);
      }

      let query = `
      SELECT 
        SUM(CASE WHEN MONTH(created_at) = MONTH(CURRENT_DATE()) 
                 AND YEAR(created_at) = YEAR(CURRENT_DATE()) THEN 1 ELSE 0 END) as actual,
        SUM(CASE WHEN MONTH(created_at) = MONTH(DATE_SUB(CURRENT_DATE(), INTERVAL 1 MONTH)) 
                 AND YEAR(created_at) = YEAR(DATE_SUB(CURRENT_DATE(), INTERVAL 1 MONTH)) THEN 1 ELSE 0 END) as anterior
      FROM patients 
      WHERE 1 = 1 
      ${tipoQuery}
    `;
      const [rows] = await pool.query<RowDataPacket[]>(query, params);

      const actual = rows[0]?.actual || 0;
      const anterior = rows[0]?.anterior || 0;

      if (anterior === 0)
        return {
          porcentaje: 100,
          actual,
          anterior,
        };
      return {
        porcentaje: ((actual - anterior) / anterior) * 100,
        actual: Number(actual),
        anterior: Number(anterior),
      };
    } catch (error) {
      console.error("Error calculating patient growth percentage:", error);
      return {
        porcentaje: 0,
        actual: 0,
        anterior: 0,
      };
    }
  }

  async getFrequentAlerts(
    tipo?: string,
    especialidad?: string
  ): Promise<AlertFrequency[]> {
    const pool = getPool();
    try {
      let tipoQuery = ``;
      let params: any[] = [];
      let especialidadQuery = ``;
      if (tipo !== "") {
        tipoQuery = `AND p.tipo_paciente = ?`;
        params.push(tipo);
      }
      if (especialidad !== "") {
        especialidadQuery = `AND u.especialidad = ?`;
        params.push(especialidad);
      }

      let query = `SELECT 
          ma.tipo AS nombre,
          COUNT(DISTINCT ma.patient_id) AS casos
        FROM medical_alerts ma
        JOIN patients p ON ma.patient_id = p.id
        JOIN users u ON p.user_id = u.id
        WHERE 1 = 1
          ${tipoQuery}
          ${especialidadQuery}
        GROUP BY ma.tipo
        ORDER BY casos DESC
        LIMIT 5
        `;
      const [rows] = await pool.query<RowDataPacket[]>(query, params);

      return rows.map((row) => ({
        nombre: row.nombre,
        casos: row.casos,
      }));
    } catch (error) {
      console.error("Error getting frequent alerts:", error);
      return [];
    }
  }

  async getFrequentPatientAge(
    tipo?: string,
    especialidad?: string
  ): Promise<FrequentPatientAge[]> {
    const pool = getPool();

    try {
      let tipoQuery = "";
      let params: any[] = [];
      if (tipo !== "") {
        tipoQuery = `AND p.tipo_paciente = ?`;
        params.push(tipo);
      }

      let query = `SELECT 
      CASE 
        WHEN p.edad  < 18 THEN '0-17'
        WHEN p.edad BETWEEN 18 AND 35 THEN '18-35'
        WHEN p.edad BETWEEN 36 AND 55 THEN '36-55'
        ELSE '56+'
      END AS rango_edad,
      COUNT(DISTINCT p.id) AS casos
    FROM patients p
    WHERE 1 = 1 
    ${tipoQuery}
    GROUP BY 
      CASE 
        WHEN p.edad  < 18 THEN '0-17'
        WHEN p.edad BETWEEN 18 AND 35 THEN '18-35'
        WHEN p.edad BETWEEN 36 AND 55 THEN '36-55'
        ELSE '56+'
      END
    ORDER BY rango_edad
    LIMIT 5

     `;

      const [rows] = await pool.query<RowDataPacket[]>(query, params);
      return rows.map((row) => ({
        edad: row.rango_edad,
        casos: row.casos,
      }));
    } catch (error) {
      console.error("Error getting frequent patient age:", error);
      return [];
    }
  }

  async getFrequentPatientAlerts(
    tipo?: string,
    especialidad?: string
  ): Promise<PatientAlertsFrequency[]> {
    const pool = getPool();
    try {
      let tipoQuery = "";
      let params: any[] = [];
      if (tipo !== "") {
        tipoQuery = `AND p.tipo_paciente = ?`;
        params.push(tipo);
      }

      let query = `
SELECT 
p.id AS paciente_id,
CONCAT(u.nombres, ' ', u.apellidos) AS paciente_nombre,
ma.tipo AS tipo_alerta,
COUNT(ma.id) AS cantidad_alertas
FROM medical_alerts ma
JOIN patients p ON ma.patient_id = p.id
JOIN users u ON p.user_id = u.id
WHERE 1 = 1 
${tipoQuery}
GROUP BY p.id, paciente_nombre, ma.tipo
ORDER BY p.id, ma.tipo
LIMIT 5
`;
      const [rows] = await pool.query<RowDataPacket[]>(query, params);
      const reducedRows: PatientAlertsFrequency[] = Object.values(
        rows.reduce<Record<string, PatientAlertsFrequency>>((acc, row) => {
          const key = row.paciente_nombre;

          if (!acc[key]) {
            acc[key] = {
              paciente_nombre: key,
              alertas: [],
            };
          }

          acc[key].alertas.push({
            nombre: row.tipo_alerta,
            casos: row.cantidad_alertas,
          });

          return acc;
        }, {})
      );
      return reducedRows;
    } catch (error) {
      console.error("Error getting frequent patient alerts:", error);
      return [];
    }
  }
  async getFrequentCompletedForms(
    tipo?: string | undefined,
    especialidad?: string | undefined
  ): Promise<FrequentCompletedForms[]> {
    const pool = getPool();
    try {
      let especialidadQuery = ``;
      let params: any[] = [];
      if (especialidad !== "") {
        especialidadQuery = `AND mf.especialidad = ?`;
        params.push(especialidad);
      }

      let query = `SELECT mf.nombre as formulario, COUNT(*) as casos 
      FROM completed_forms cf 
      JOIN msp_forms mf 
      ON cf.msp_form_id = mf.id
       WHERE 1 = 1 
       ${especialidadQuery} 
       GROUP BY mf.codigo
        ORDER BY casos 
        DESC LIMIT 5`;

      const [rows] = await pool.query<RowDataPacket[]>(query, params);
      return rows.map((row) => ({
        formulario: row.formulario,
        casos: row.casos,
      }));
    } catch (error) {
      console.error("Error getting frequent patient alerts:", error);
      return [];
    }
  }

  async getFrequentGender(
    tipo?: string,
    especialidad?: string
  ): Promise<FrequentGender[]> {
    const pool = getPool();
    try {
      let tipoQuery = ``;
      let params: any[] = [];

      let query = `
      SELECT 
      p.genero,
      COUNT(DISTINCT p.id) AS casos
    FROM users p
    WHERE 1 = 1 
    AND p.tipo = "patient"
    GROUP BY p.genero
    ORDER BY p.genero
    LIMIT 5  
      `;

      const [rows] = await pool.query<RowDataPacket[]>(query, params);
      return rows.map((row) => ({
        genero: row.genero,
        casos: row.casos,
      }));
    } catch (error) {
      console.error("Error getting frequent patient alerts:", error);
      return [];
    }
  }
}
