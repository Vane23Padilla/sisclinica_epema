import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import type {
  User,
  LoginCredentials,
  CreateUserData,
  UserWithResetPassword,
} from "../../domain/entities/User";
import type { UserRepository } from "../../domain/repositories/UserRepository";
import { getPool } from "@/lib/db";
import type { RowDataPacket } from "mysql2";
import { MyError } from "@/src/utils/error/MyError";

// función de mapeo directo
function mapUser(row: RowDataPacket): User {
  return {
    id: row.id,
    cedula: row.cedula,
    nombres: row.nombres,
    apellidos: row.apellidos,
    genero: row.genero ?? undefined,
    fechaNacimiento: row.fecha_nacimiento,
    direccion: row.direccion,
    email: row.email,
    telefono: row.telefono ?? undefined,
    tipo: row.tipo,
    especialidad: row.especialidad,
    activo: !!row.activo,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapUserWithResetPassword(row: RowDataPacket): UserWithResetPassword {
  return {
    ...mapUser(row),
    code: row.codigo_password ?? "",
    fecha_codigo_password: row.fecha_codigo_password,
  };
}

export class MySQLUserRepository implements UserRepository {
  async findAll(): Promise<User[]> {
    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM users ORDER BY created_at DESC"
    );
    if (!rows) return [];
    return rows.map((row) => mapUser(row));
  }

  findByUsername(username: string): Promise<User | null> {
    throw new Error("Method not implemented.");
  }

  async findByEmail(
    email: string,
    id?: string
  ): Promise<UserWithResetPassword | null> {
    const pool = getPool();
    let conditionalId = "";
    let params: any[] = [email];
    if (id) {
      conditionalId = "AND id != ?";
      params.push(id);
    }
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM users 
      WHERE email = ? 
      ${conditionalId}
       LIMIT 1`,
      params
    );
    if (!rows || rows.length === 0) return null;
    return mapUserWithResetPassword(rows[0]);

  }

  async create(data: CreateUserData): Promise<User> {
    const pool = getPool();
    const id = uuidv4();
    const passwordHash = await bcrypt.hash(data.password, 10);

    await pool.query(
      `INSERT INTO users
      (id, cedula, nombres, apellidos, genero, fecha_nacimiento, direccion, email, telefono, password_hash, tipo, especialidad, activo)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        data.cedula,
        data.nombres,
        data.apellidos,
        data.genero || null,
        data.fechaNacimiento || null,
        data.direccion || null,
        data.email,
        data.telefono || null,
        passwordHash,
        data.tipo,
        data.especialidad || null,
        true, // activo por defecto
      ]
    );
    const createdUser = await this.findById(id);
    if (!createdUser) {
      throw new Error("Error al crear usuario");
    }
    return createdUser;
  }

  async update(id: string, data: Partial<User>): Promise<User> {
    const pool = getPool();

    const allowedFields = [
      "nombres",
      "apellidos",
      "genero",
      "fecha_nacimiento",
      "direccion",
      "email",
      "telefono",
      "especialidad",
      "activo",
    ];

    const updateFields: string[] = [];
    const updateValues: any[] = [];

    Object.entries(data).forEach(([key, value]) => {
      if (allowedFields.includes(key)) {
        const dbField = key === "fechaNacimiento" ? "fecha_nacimiento" : key;
        updateFields.push(`${dbField} = ?`);
        updateValues.push(value);
      }
    });

    if (updateFields.length === 0) {
      throw new Error("No hay campos válidos para actualizar");
    }

    updateValues.push(id);

    await pool.query(
      `UPDATE users SET ${updateFields.join(
        ", "
      )}, updated_at = NOW() WHERE id = ?`,
      updateValues
    );

    const updatedUser = await this.findById(id);
    if (!updatedUser) {
      throw new Error("Error al actualizar usuario");
    }

    return updatedUser;
  }

  async delete(id: string): Promise<void> {
    throw new Error("Method not implemented.");
  }

  async findById(id: string): Promise<User | null> {
    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM users WHERE id = ? LIMIT 1",
      [id]
    );
    if (!rows || rows.length === 0) return null;
    return mapUser(rows[0]);
  }

  async findByCedula(cedula: string): Promise<User | null> {
    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM users WHERE cedula = ? LIMIT 1",
      [cedula]
    );

    if (!rows || rows.length === 0) return null;
    return mapUser(rows[0]);
  }

  async authenticate(credentials: LoginCredentials): Promise<User | null> {
    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM users WHERE email = ? LIMIT 1",
      [credentials.email]
    );
    if (!rows || rows.length === 0) return null;

    const row = rows[0];
    const ok = await bcrypt.compare(credentials.password, row.password_hash);
    if (!ok) return null;
    if (!row.activo) return null;

    return mapUser(row);
  }

  async sendCode(email: string): Promise<void> {
    const pool = getPool();
    const date = new Date();
    const code = Math.floor(100000 + Math.random() * 900000);
    const [result] = await pool.query(
      "UPDATE users SET codigo_password = ?, fecha_codigo_password = ? WHERE email = ?",
      [code, date, email]
    );
    if (result.affectedRows === 0) {
      throw new MyError("Error al enviar el código", 500);
    }
  }

  async resetPassword(
    email: string,
    code: string,
    password: string
  ): Promise<void> {
    const pool = getPool();
    const [result] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM users WHERE email = ? AND codigo_password = ? LIMIT 1",
      [email, code]
    );
    if (!result || result.length === 0) {
      throw new MyError("Código o cédula incorrectos", 404);
    }

    const user = mapUser(result[0]);
    const passwordHash = await bcrypt.hash(password, 10);
    await pool.query("UPDATE users SET password_hash = ? WHERE email = ?", [
      passwordHash,
      user.email,
    ]);
  }
}
