import { getPool } from "@/lib/db";
import {
  CreateMedicalAlertData,
  MedicalAlert,
} from "@/src/domain/entities/MedicalAlert";
import { MedicalAlertRepository } from "@/src/domain/repositories/MedicalAlert";
import { RowDataPacket } from "mysql2";
import { v4 as uuidv4 } from "uuid";

function mapMedicalAlert(row: RowDataPacket): MedicalAlert {
  return {
    id: row.id,
    patient_id: row.patient_id,
    tipo: row.tipo,
    descripcion: row.descripcion,
    activa: row.activa,
  };
}

export class MySQLMedicalAlertRepository implements MedicalAlertRepository {
  async findById(id: string): Promise<MedicalAlert | null> {
    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM medical_alerts WHERE id = ?`,
      [id]
    );
    if (rows.length === 0) {
      return null;
    }
    return mapMedicalAlert(rows[0]);
  }
  async create(data: CreateMedicalAlertData): Promise<MedicalAlert> {
    const pool = getPool();
    const id = uuidv4();
    await pool.query(
      `INSERT INTO medical_alerts (id, patient_id, tipo, descripcion, activa) VALUES (?, ?, ?, ?, ?)`,
      [id, data.patient_id, data.tipo, data.descripcion, data.activa]
    );

    const createdMedicalAlert = await this.findById(id);
    if (!createdMedicalAlert) {
      throw new Error("Error al crear alerta médica");
    }
    return createdMedicalAlert;
  }

  async createMany(data: CreateMedicalAlertData[]): Promise<Boolean> {
    const pool = getPool();
    const [result] = await pool.query(
      `INSERT INTO medical_alerts (id, patient_id, tipo, descripcion, activa) VALUES ?`,
      [
        data.map((item) => [
          uuidv4(),
          item.patient_id,
          item.tipo,
          item.descripcion,
          item.activa,
        ]),
      ]
    );
    return true;
  }

  async deleteMany(ids: string[]): Promise<Boolean> {
    const pool = getPool();
    const [result] = await pool.query(
      `DELETE FROM medical_alerts WHERE id IN (?)`,
      [ids]
    );
    return result.affectedRows > 0;
  }
}
