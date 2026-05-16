import { NextRequest, NextResponse } from "next/server"
import { query, execute } from "@/lib/db"
import { getSession } from "@/lib/auth"

export async function GET() {
  const session = await getSession()
  if (!session || session.rol === "residente")
    return NextResponse.json({ error: "Acceso denegado." }, { status: 403 })

  const rows = await query(`
    SELECT u.id_usuario, u.nombre, u.correo, u.rol, u.estado, u.vivienda_id,
           v.numero AS vivienda_numero
    FROM usuarios u
    LEFT JOIN viviendas v ON v.id_vivienda = u.vivienda_id
    ORDER BY u.rol, u.nombre
  `)
  return NextResponse.json(rows)
}

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session || session.rol !== "admin")
    return NextResponse.json({ error: "Acceso denegado." }, { status: 403 })
  try {
    const { nombre, correo, rol, password, viviendaId } = await req.json()
    const bcrypt = await import("bcryptjs")
    const hash = await bcrypt.hash(password || "cambia123", 10)
    const r = await execute(
      "INSERT INTO usuarios (nombre, correo, password_hash, rol, estado, vivienda_id) VALUES (?, ?, ?, ?, 'activo', ?)",
      [nombre, correo, hash, rol || "residente", viviendaId || null]
    )
    return NextResponse.json({ ok: true, id: r.insertId }, { status: 201 })
  } catch (e: any) {
    if (e?.code === "ER_DUP_ENTRY")
      return NextResponse.json({ error: "Ya existe un usuario con ese correo." }, { status: 409 })
    return NextResponse.json({ error: "Error al crear usuario" }, { status: 500 })
  }
}
