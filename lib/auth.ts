// ── Auth helpers ──────────────────────────────────────────────
import { cookies } from "next/headers"
import { query } from "./db"

export interface Session {
  id: number
  nombre: string
  correo: string
  rol: "admin" | "residente" | "ti"
  viviendaId?: number
}

/** Lee la sesión desde la cookie simple (base64 JSON) */
export async function getSession(): Promise<Session | null> {
  try {
    const cookieStore = await cookies()
    const raw = cookieStore.get("aq_session")?.value
    if (!raw) return null
    const session: Session = JSON.parse(Buffer.from(raw, "base64").toString("utf8"))
    return session
  } catch {
    return null
  }
}

/** Crea el valor de la cookie */
export function makeSessionCookie(session: Session): string {
  return Buffer.from(JSON.stringify(session)).toString("base64")
}

/** Verifica credenciales contra la BD */
export async function verificarCredenciales(
  correo: string,
  password: string
): Promise<Session | null> {
  const bcrypt = await import("bcryptjs")
  const rows = await query<{
    id_usuario: number; nombre: string; correo: string
    rol: string; password_hash: string; vivienda_id: number | null
  }>(
    "SELECT id_usuario, nombre, correo, rol, password_hash, vivienda_id FROM usuarios WHERE correo = ? AND estado = 'activo' LIMIT 1",
    [correo]
  )
  if (!rows.length) return null
  const user = rows[0]
  const ok = await bcrypt.compare(password, user.password_hash)
  if (!ok) return null
  return {
    id:         user.id_usuario,
    nombre:     user.nombre,
    correo:     user.correo,
    rol:        user.rol as Session["rol"],
    viviendaId: user.vivienda_id ?? undefined,
  }
}
