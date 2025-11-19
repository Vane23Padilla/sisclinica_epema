import { getPool } from "@/lib/db";
import { MspForm } from "@/src/domain/entities/MspForm";
import { MspFormRepository } from "@/src/domain/repositories/MspFormRepository";
import { RowDataPacket } from "mysql2";

function mapMspForm(row: RowDataPacket): MspForm {
  return {
    id: row.id,
    nombre: row.nombre,
    codigo: row.codigo,
    especialidad: row.especialidad,
    tipo: row.tipo,
    activo: row.activo,
  };
}

export class MySQLMspFormRepository implements MspFormRepository {
  private forms: MspForm[] = [];

  async findAll(): Promise<MspForm[]> {
    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM msp_forms");
    if (rows.length === 0) return [];
    return rows.map((row) => mapMspForm(row));
  }

  async findById(id: string): Promise<MspForm | null> {
    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM msp_forms WHERE id = ?",
      [id]
    );
    if (rows.length === 0) return null;
    return mapMspForm(rows[0]);
  }

  async findByCodigo(codigo: string): Promise<MspForm | null> {
    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM msp_forms WHERE codigo = ?",
      [codigo]
    );
    if (rows.length === 0) return null;
    return mapMspForm(rows[0]);
  }
}
