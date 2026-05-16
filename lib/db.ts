// ── Conexión MySQL ────────────────────────────────────────────
// Reutiliza el pool entre llamadas en desarrollo (HMR safe)
import mysql from "mysql2/promise"

const CONFIG = {
  host:     "localhost",
  port:     3306,
  database: "db_aquacondo",
  user:     "root",
  password: "Sistemas@2024",
  timezone: "+00:00",
  ssl:      false,
  waitForConnections: true,
  connectionLimit:    10,
  queueLimit:         0,
}

// Singleton en desarrollo para evitar múltiples pools con HMR
const globalForMysql = global as unknown as { mysqlPool?: mysql.Pool }

export const pool: mysql.Pool =
  globalForMysql.mysqlPool ?? mysql.createPool(CONFIG)

if (process.env.NODE_ENV !== "production") {
  globalForMysql.mysqlPool = pool
}

/** Ejecuta una query y devuelve las filas */
export async function query<T = Record<string, unknown>>(
  sql: string,
  values?: unknown[]
): Promise<T[]> {
  const [rows] = await pool.execute(sql, values)
  return rows as T[]
}

/** Ejecuta INSERT/UPDATE/DELETE y devuelve el resultado */
export async function execute(
  sql: string,
  values?: unknown[]
): Promise<mysql.ResultSetHeader> {
  const [result] = await pool.execute(sql, values)
  return result as mysql.ResultSetHeader
}
