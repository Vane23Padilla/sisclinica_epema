import { RowDataPacket } from "mysql2";
import { CreatePatientData, Patient } from "@/src/domain/entities/Patient";
import { PatientRepository } from "@/src/domain/repositories/PatientRepository";
import { getPool } from "@/lib/db";
import { v4 as uuidv4 } from "uuid";

interface PatientWithStats extends Patient {
  totalConsultas?: number;
  ultimaConsultaReal?: string;
  siguienteNumeroFormulario?: number;
  historialClinico?: PatientWithHistory;
}

interface PatientWithHistory {
  historialMedicinaGeneral?: string;
  historialOdontologia?: string;
}

function mapPatient(row: RowDataPacket): PatientWithStats {
  const formatDate = (dateString: string | null): string => {
    if (!dateString) return "Nunca";

    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "Nunca";

      return date.toLocaleDateString("es-ES", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (error) {
      return "Nunca";
    }
  };

  // Formatear última consulta
  const ultimaConsultaFormateada = formatDate(
    row.ultima_consulta_real || "Nunca",
  );
  return {
    id: row.patient_id,
    user_id: row.user_id,
    cedula: row.cedula,
    nombres: row.nombres,
    apellidos: row.apellidos,
    edad: row.edad,
    genero: row.genero,
    tipoPaciente: row.tipo_paciente,
    ultimaConsulta: row.ultima_consulta || "Nunca",
    alertas: row.alertas_concat
      ? String(row.alertas_concat)
          .split("||") // separa cada alerta
          .map((a) => {
            const [tipo, created_at, descripcion] = a.split("|");
            return { tipo, created_at, descripcion };
          })
      : [],
    fechaNacimiento: row.fecha_nacimiento,
    direccion: row.direccion,
    email: row.email,
    telefono: row.telefono,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    totalConsultas: row.total_consultas || 0,
    ultimaConsultaReal: ultimaConsultaFormateada,
    siguienteNumeroFormulario: row.siguiente_numero_formulario || 1,
  };
}

export class MySQLPatientRepository implements PatientRepository {
  async findAll(): Promise<Patient[]> {
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT 
    u.id as user_id, u.cedula, u.nombres, u.apellidos, u.genero, u.fecha_nacimiento, 
    u.direccion, u.email, u.telefono, u.created_at, u.updated_at,
    p.id as patient_id, p.tipo_paciente, p.edad, p.ultima_consulta,
    GROUP_CONCAT(
      CONCAT_WS('|', ma.tipo, ma.created_at, ma.descripcion)
      SEPARATOR '||'
    ) AS alertas_concat,
    (
      SELECT COUNT(*) 
      FROM completed_forms cf 
      WHERE cf.patient_id = p.id
    ) as total_consultas,
    (
      SELECT MAX(cf.created_at) 
      FROM completed_forms cf 
      WHERE cf.patient_id = p.id
    ) as ultima_consulta_real
  FROM patients p 
  INNER JOIN users u ON p.user_id = u.id
  LEFT JOIN medical_alerts ma ON ma.patient_id = p.id AND ma.activa = TRUE
  WHERE 
    u.activo = TRUE
  GROUP BY 
    u.id, u.cedula, u.nombres, u.apellidos, u.genero, u.fecha_nacimiento,
    u.direccion, u.email, u.telefono, u.created_at, u.updated_at,
    p.id, p.tipo_paciente, p.edad, p.ultima_consulta
  ORDER BY u.created_at DESC`
  );
  if (rows.length === 0) return [];
  return rows.map((row) => mapPatient(row));
}

  async findById(id: string): Promise<Patient | null> {
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    `
    SELECT 
      u.id as user_id, u.cedula, u.nombres, u.apellidos, u.genero, u.fecha_nacimiento, 
      u.direccion, u.email, u.telefono, u.created_at, u.updated_at,
      p.id as patient_id, p.tipo_paciente, p.edad, p.ultima_consulta,
      GROUP_CONCAT(
        CONCAT_WS('|', ma.tipo, ma.created_at, ma.descripcion)
        SEPARATOR '||'
      ) AS alertas_concat,
      (
        SELECT COUNT(*) 
        FROM completed_forms cf 
        WHERE cf.patient_id = p.id
      ) as total_consultas,
      (
        SELECT MAX(cf.created_at) 
        FROM completed_forms cf 
        WHERE cf.patient_id = p.id
      ) as ultima_consulta_real
    FROM patients p 
    INNER JOIN users u ON p.user_id = u.id
    LEFT JOIN medical_alerts ma ON ma.patient_id = p.id AND ma.activa = TRUE
    WHERE 
      u.activo = TRUE AND
      p.id = ?
    GROUP BY 
      u.id, u.cedula, u.nombres, u.apellidos, u.genero, u.fecha_nacimiento,
      u.direccion, u.email, u.telefono, u.created_at, u.updated_at,
      p.id, p.tipo_paciente, p.edad, p.ultima_consulta
    ORDER BY u.created_at DESC
    `,
    [id]
  );

  if (rows.length === 0) return null;

  return mapPatient(rows[0]);
}

  async findByCedula(cedula: string): Promise<Patient | null> {
    const pool = getPool();

    const [rows] = await pool.query<RowDataPacket[]>(
      `
      SELECT 
      u.id as user_id, u.cedula, u.nombres, u.apellidos, u.genero, u.fecha_nacimiento, 
      u.direccion, u.email, u.telefono, u.created_at, u.updated_at,
      p.id as patient_id, p.tipo_paciente, p.edad, p.ultima_consulta,
        GROUP_CONCAT(
    CONCAT_WS('|', ma.tipo, ma.created_at, ma.descripcion)
    SEPARATOR '||'
  ) AS alertas_concat,
      -- CORREGIDO: Usar subconsulta para contar correctamente
      (
        SELECT COUNT(*) 
        FROM completed_forms cf 
        WHERE cf.patient_id = p.id
      ) as total_consultas,
      (
        SELECT MAX(cf.created_at) 
        FROM completed_forms cf 
        WHERE cf.patient_id = p.id
      ) as ultima_consulta_real
    FROM patients p 
    INNER JOIN users u ON p.user_id = u.id
    LEFT JOIN medical_alerts ma ON ma.patient_id = p.id AND ma.activa = TRUE
    WHERE 
      u.tipo = 'patient' AND 
      u.activo = TRUE AND
      u.cedula = ?
    GROUP BY 
      u.id, u.cedula, u.nombres, u.apellidos, u.genero, u.fecha_nacimiento,
      u.direccion, u.email, u.telefono, u.created_at, u.updated_at,
      p.id, p.tipo_paciente, p.edad, p.ultima_consulta
    ORDER BY u.created_at DESC
      `,
      [cedula],
    );

    if (rows.length === 0) return null;
    return mapPatient(rows[0]);
  }

  // Agregar después del método findByCedula (línea ~193)

  async findByUserId(userId: string): Promise<Patient | null> {
  const pool = getPool();

  const [rows] = await pool.query<RowDataPacket[]>(
    `
    SELECT 
      u.id as user_id, u.cedula, u.nombres, u.apellidos, u.genero, u.fecha_nacimiento, 
      u.direccion, u.email, u.telefono, u.created_at, u.updated_at,
      p.id as patient_id, p.tipo_paciente, p.edad, p.ultima_consulta,
      GROUP_CONCAT(
        CONCAT_WS('|', ma.tipo, ma.created_at, ma.descripcion)
        SEPARATOR '||'
      ) AS alertas_concat,
      (
        SELECT COUNT(*) 
        FROM completed_forms cf 
        WHERE cf.patient_id = p.id
      ) as total_consultas,
      (
        SELECT MAX(cf.created_at) 
        FROM completed_forms cf 
        WHERE cf.patient_id = p.id
      ) as ultima_consulta_real
    FROM patients p 
    INNER JOIN users u ON p.user_id = u.id
    LEFT JOIN medical_alerts ma ON ma.patient_id = p.id AND ma.activa = TRUE
    WHERE 
      u.activo = TRUE AND
      p.user_id = ?
    GROUP BY 
      u.id, u.cedula, u.nombres, u.apellidos, u.genero, u.fecha_nacimiento,
      u.direccion, u.email, u.telefono, u.created_at, u.updated_at,
      p.id, p.tipo_paciente, p.edad, p.ultima_consulta
    `,
    [userId]
  );

  if (rows.length === 0) return null;
  return mapPatient(rows[0]);
}

  async findByEmail(email: string, id?: string): Promise<Patient | null> {
    const pool = getPool();

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM patients WHERE email = ?`,
    );
    if (rows.length === 0) return null;
    return mapPatient(rows[0]);
  }

  /*************************************************** */
  async findByCedulaWithFormStats(
    cedula: string,
    formCode?: string,
    doctorId?: string,
  ): Promise<
    | (Patient & {
        totalConsultas: number;
        ultimaConsultaReal: string;
        siguienteNumeroFormulario: number;
        ultimoNumeroFormulario?: string;
        historialClinico?: PatientWithHistory;
      })
    | null
  > {
    const pool = getPool();

    let query = `
   SELECT 
    u.id as user_id,
     u.cedula, u.nombres, 
     u.apellidos, u.genero, 
     u.fecha_nacimiento, 
    u.direccion,
     u.email, 
     u.telefono, 
     u.created_at, 
     u.updated_at,
    p.id as patient_id, 
    p.tipo_paciente, 
    p.edad, 
    p.ultima_consulta,
      GROUP_CONCAT(
    CONCAT_WS('|', ma.tipo, ma.created_at, ma.descripcion)
    SEPARATOR '||'
  ) AS alertas_concat,
    (
      SELECT COUNT(*) 
      FROM completed_forms cf 
      WHERE cf.patient_id = p.id
    ) as total_consultas,
    (
      SELECT MAX(cf.created_at) 
      FROM completed_forms cf 
      WHERE cf.patient_id = p.id
    ) as ultima_consulta_real
`;

    const params: any[] = [];

    if (formCode) {
      // Obtener el tipo de formulario
      const [formRows] = await pool.query<RowDataPacket[]>(
        "SELECT tipo FROM msp_forms WHERE codigo = ?",
        [formCode],
      );
      const formTipo = formRows[0]?.tipo;

      if (formTipo === "receta" && doctorId) {
        // PARA RECETAS: CONTAR POR DOCTOR + CÓDIGO ESPECÍFICO
        query += `,
    (
      SELECT COUNT(*) 
      FROM completed_forms cf 
      INNER JOIN msp_forms mf ON cf.msp_form_id = mf.id 
      WHERE cf.patient_id = p.id AND mf.codigo = ? AND cf.doctor_id = ?
    ) as consultas_tipo_especifico,
    (
      SELECT cf.data->>'$.numero'
      FROM completed_forms cf 
      INNER JOIN msp_forms mf ON cf.msp_form_id = mf.id 
      WHERE cf.patient_id = p.id AND mf.codigo = ? AND cf.doctor_id = ?
      ORDER BY cf.created_at DESC 
      LIMIT 1
    ) as ultimo_numero_formulario
    `;
        // Añadir los parámetros para AMBAS subconsultas
        params.push(formCode, doctorId, formCode, doctorId);
      } else {
        // PARA FORMULARIOS NORMALES: CONTAR POR TIPO
        query += `,
    (
      SELECT COUNT(*) 
      FROM completed_forms cf 
      INNER JOIN msp_forms mf ON cf.msp_form_id = mf.id 
      WHERE cf.patient_id = p.id AND mf.tipo = ?
    ) as consultas_tipo_especifico,
    (
      SELECT cf.data->>'$.numero'
      FROM completed_forms cf 
      INNER JOIN msp_forms mf ON cf.msp_form_id = mf.id 
      WHERE cf.patient_id = p.id AND mf.tipo = ?
      ORDER BY cf.created_at DESC 
      LIMIT 1
    ) as ultimo_numero_formulario
    `;
        // Añadir el parámetro para AMBAS subconsultas
        params.push(formTipo, formTipo);
      }
    }

    query += `
  FROM patients p 
  INNER JOIN users u ON p.user_id = u.id
  LEFT JOIN medical_alerts ma ON ma.patient_id = p.id AND ma.activa = TRUE
  WHERE 
    u.tipo = 'patient' AND 
    u.activo = TRUE AND
    u.cedula = ?
  GROUP BY 
    u.id, u.cedula, u.nombres, u.apellidos, u.genero, u.fecha_nacimiento,
    u.direccion, u.email, u.telefono, u.created_at, u.updated_at,
    p.id, p.tipo_paciente, p.edad, p.ultima_consulta
`;

    // Añadir cedula AL FINAL de los parámetros
    params.push(cedula);

    const [rows] = await pool.query<RowDataPacket[]>(query, params);

    if (rows.length === 0) return null;

    const queryCountNext = `SELECT COUNT(*) as numero_formulario FROM completed_forms cf
    INNER JOIN msp_forms mf ON cf.msp_form_id = mf.id
    WHERE cf.doctor_id = ? AND mf.codigo = ?
    ORDER BY cf.created_at DESC
    LIMIT 1
    `;
    const [countNext] = await pool.query<RowDataPacket[]>(queryCountNext, [
      doctorId,
      formCode,
    ]);

    const [medicinaGeneralData] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM completed_forms cf
    INNER JOIN msp_forms mf ON cf.msp_form_id = mf.id
    WHERE cf.patient_id = ? AND mf.especialidad = 'Medicina General'
    ORDER BY cf.created_at DESC
    LIMIT 1
    `,
      [rows[0].patient_id],
    );

    const [odontologiaData] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM completed_forms cf
    INNER JOIN msp_forms mf ON cf.msp_form_id = mf.id
    WHERE cf.patient_id = ? AND mf.especialidad = 'Odontología'
    ORDER BY cf.created_at DESC
    LIMIT 1
    `,
      [rows[0].patient_id],
    );

    const parserData = (data?: string) => {
      if (!data) return {}; // si viene undefined, null o ""
      try {
        return JSON.parse(data);
      } catch (err) {
        console.error("⚠️ ERROR al parsear JSON:", err);
        return {};
      }
    };

    const medicinaGeneral =
      medicinaGeneralData.length === 0
        ? {}
        : parserData(medicinaGeneralData[0]?.data);
    const odontologia =
      odontologiaData.length === 0 ? {} : parserData(odontologiaData[0]?.data);
    const historialClinico: PatientWithHistory = {
      historialMedicinaGeneral: medicinaGeneral?.numero || "",
      historialOdontologia: odontologia?.numero || "",
    };
    const patientData = mapPatient(rows[0]);
    const consultasTipoEspecifico = rows[0]?.consultas_tipo_especifico || 0;

    return {
      ...patientData,
      totalConsultas: patientData.totalConsultas || 0,
      ultimaConsultaReal: patientData.ultimaConsultaReal || "Nunca",
      siguienteNumeroFormulario: countNext[0]?.numero_formulario + 1,
      ultimoNumeroFormulario: rows[0]?.ultimo_numero_formulario || 0,
      historialClinico,
    };
  }

  async search(term: string): Promise<Patient[]> {
    const pool = getPool();
    let query = `
      SELECT 
        u.id as user_id, u.cedula, u.nombres, u.apellidos, u.genero, u.fecha_nacimiento, 
        u.direccion, u.email, u.telefono, u.created_at, u.updated_at,
        p.id as patient_id, p.tipo_paciente, p.edad, p.ultima_consulta,
          GROUP_CONCAT(
    CONCAT_WS('|', ma.tipo, ma.created_at, ma.descripcion)
    SEPARATOR '||'
  ) AS alertas_concat,
        -- NUEVO: Estadísticas de consultas
        COUNT(cf.id) as total_consultas,
        MAX(cf.created_at) as ultima_consulta_real
      FROM users u
      INNER JOIN patients p ON u.id = p.user_id
      LEFT JOIN medical_alerts ma ON ma.patient_id = p.id AND ma.activa = TRUE
      LEFT JOIN completed_forms cf ON cf.patient_id = p.id
      WHERE u.tipo = 'patient' AND u.activo = TRUE
    `;

    const params: any[] = [];

    if (term) {
      query += ` AND (u.nombres LIKE ? OR u.apellidos LIKE ? OR u.cedula LIKE ?)`;
      const searchTerm = `%${term}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    query += `
      GROUP BY 
        u.id, u.cedula, u.nombres, u.apellidos, u.genero, u.fecha_nacimiento,
        u.direccion, u.email, u.telefono, u.created_at, u.updated_at,
        p.id, p.tipo_paciente, p.edad, p.ultima_consulta
      ORDER BY u.created_at DESC
    `;
    const [rows] = await pool.query<RowDataPacket[]>(query, params);
    if (rows.length === 0) return [];
    return rows.map((row) => mapPatient(row));
  }

 async create(data: CreatePatientData): Promise<Patient> {
  const pool = getPool();

  if (!["general", "ocupacional"].includes(data.tipoPaciente)) {
    throw new Error("Tipo de paciente inválido");
  }

  console.log("🔵 Iniciando creación de paciente con cédula:", data.cedula);

  // ✅ PASO 1: Verificar si ya existe un usuario con esa cédula
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    console.log("🔵 Transacción iniciada");

    // Buscar usuario por cédula en la tabla users (no en patients)
    const [userRows] = await connection.query<RowDataPacket[]>(
      "SELECT * FROM users WHERE cedula = ? LIMIT 1",
      [data.cedula]
    );

    console.log("🔵 Usuarios encontrados:", userRows.length);

    let userId: string;

    if (userRows.length > 0) {
      // ✅ CASO 1: Ya existe un usuario con esa cédula
      const existingUser = userRows[0];
      userId = existingUser.id;

      console.log("🔵 Usuario existente encontrado:", {
        id: userId,
        tipo: existingUser.tipo,
        cedula: existingUser.cedula
      });

      // Verificar si ya es paciente
      console.log("🔵 Verificando si ya es paciente...");
      const existingPatient = await this.findByUserId(userId);
      
      console.log("🔵 Resultado de búsqueda de paciente:", existingPatient ? "YA ES PACIENTE" : "NO ES PACIENTE");

      if (existingPatient) {
        await connection.rollback();
        connection.release();
        throw new Error("Este usuario ya está registrado como paciente");
      }

      // ✅ Es admin o doctor, permitir que también sea paciente
      console.log(`✅ Usuario existente (${existingUser.tipo}) se registrará también como paciente`);

    } else {
      // ✅ CASO 2: No existe, crear nuevo usuario
      console.log("🔵 No existe usuario, creando nuevo...");
      userId = uuidv4();

      await connection.query(
        `INSERT INTO users (id, cedula, nombres, apellidos, genero, fecha_nacimiento, direccion, email, telefono, password_hash, tipo) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'patient')`,
        [
          userId,
          data.cedula,
          data.nombres,
          data.apellidos,
          data.genero,
          data.fechaNacimiento,
          data.direccion || null,
          data.email || null,
          data.telefono || null,
          "$2b$10$hash_patient",
        ]
      );

      console.log(`✅ Nuevo usuario creado con ID: ${userId}`);
    }

    // ✅ PASO 2: Crear el registro de paciente
    console.log("🔵 Creando registro en tabla patients...");
    const edad = new Date().getFullYear() - new Date(data.fechaNacimiento).getFullYear();
    const patientId = uuidv4();

    console.log("🔵 Datos del paciente a insertar:", {
      patientId,
      userId,
      tipoPaciente: data.tipoPaciente,
      edad
    });

    await connection.query(
      `INSERT INTO patients (id, user_id, tipo_paciente, edad) VALUES (?, ?, ?, ?)`,
      [patientId, userId, data.tipoPaciente, edad]
    );

    console.log("✅ Registro en patients creado exitosamente");

    await connection.commit();
    console.log("✅ Transacción confirmada");
    connection.release();

    // Obtener el paciente creado
    console.log("🔵 Obteniendo paciente creado...");
    const createdPatient = await this.findById(patientId);
    
    if (!createdPatient) {
      throw new Error("Error al obtener el paciente creado");
    }

    console.log("✅ Paciente creado exitosamente:", createdPatient.id);
    return createdPatient;

  } catch (error) {
    console.error("❌ ERROR en create:", error);
    await connection.rollback();
    connection.release();
    throw error;
  }
}

  async update(id: string, data: CreatePatientData): Promise<Patient> {
    const pool = getPool();

    if (!["general", "ocupacional"].includes(data.tipoPaciente)) {
      throw new Error("Error al crear paciente");
    }

    const patientExists = await this.findById(id);
    if (!patientExists) {
      throw new Error("Paciente no encontrado");
    }

    const edad =
      new Date().getFullYear() - new Date(data.fechaNacimiento).getFullYear();
    const fechaNacimiento = new Date(data.fechaNacimiento)
      .toISOString()
      .split("T")[0];
    const [updatedUser] = await pool.query(
      `UPDATE users SET nombres = ?, apellidos = ?, genero = ?, fecha_nacimiento = ?, direccion = ?, email = ?, telefono = ?, updated_at = ?
      WHERE id = ?`,
      [
        data.nombres,
        data.apellidos,
        data.genero,
        fechaNacimiento,
        data.direccion || null,
        data.email || null,
        data.telefono || null,
        new Date(),
        patientExists.user_id,
      ],
    );

    if (updatedUser.affectedRows === 0) {
      throw new Error("Error al actualizar usuario");
    }

    const [updatedPatient] = await pool.query(
      `UPDATE patients SET tipo_paciente = ?, edad = ?, updated_at = ? WHERE id = ?`,
      [data.tipoPaciente, edad, new Date(), id],
    );
    if (updatedPatient.affectedRows === 0) {
      throw new Error("Error al actualizar paciente");
    }

    const createdPatient = await this.findById(id);
    if (!createdPatient) {
      throw new Error("Error al crear paciente");
    }
    return createdPatient;
  }

  async delete(id: string): Promise<void> {
    throw new Error("Not implemented");
  }
}
