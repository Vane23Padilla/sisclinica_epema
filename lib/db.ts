import mysql from "mysql2/promise";

const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "3307"),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "2001",
  database: process.env.DB_NAME || "clinical_management_system",
  waitForConnections: true,
  // Keep this low in dev to avoid exhausting server max_connections during HMR
  connectionLimit: parseInt(process.env.DB_POOL_MAX || "10"),
  queueLimit: 0,
  enableKeepAlive: true, // 👈 mantiene viva la conexión
  keepAliveInitialDelay: 0,
};

// Cache pool across hot reloads in dev to prevent creating many pools
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const globalForMysql = global as any;
let pool: mysql.Pool | null = globalForMysql.mysqlPool || null;

export function getPool() {
  if (!pool) {
    pool = mysql.createPool(dbConfig);
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    globalForMysql.mysqlPool = pool;
  }
  return pool;
}

export async function executeQuery(query: string, params: any[] = []) {
  const connection = getPool();
  try {
    const [results] = await connection.execute(query, params);
    return results;
  } catch (error) {
    console.error("Database query error:", error);
    throw error;
  }
}

export async function executeTransaction(
  queries: { query: string; params: any[] }[]
) {
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();

    const results = [];
    for (const { query, params } of queries) {
      const [result] = await connection.execute(query, params);
      results.push(result);
    }

    await connection.commit();
    return results;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
