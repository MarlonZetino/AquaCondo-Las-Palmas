import { NextRequest, NextResponse } from "next/server"
import { query, execute } from "@/lib/db"
import { getSession } from "@/lib/auth"

export async function GET() {
  try {
    const rows = await query(`
      SELECT v.*, t.id_tinaco, t.capacidad_litros, t.nivel_actual_litros,
             t.sensor_conectado, t.ultima_lectura,
             ROUND(t.nivel_actual_litros / t.capacidad_litros * 100) AS nivel_pct
      FROM viviendas v
      LEFT JOIN tinacos t ON t.vivienda_id = v.id_vivienda
      ORDER BY v.numero
    `)
    return NextResponse.json(rows)
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: "Error al obtener viviendas" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session || session.rol !== "admin")
    return NextResponse.json({ error: "Acceso denegado. No tiene permisos para esta sección." }, { status: 403 })

  try {
    const { numero, descripcion, estado, nombre, correo, telefono, capacidadLitros } = await req.json()
    if (!numero || !nombre || !correo)
      return NextResponse.json({ error: "Campos requeridos: número, nombre, correo" }, { status: 400 })

    // Verificar duplicado
    const exists = await query("SELECT id_vivienda FROM viviendas WHERE numero = ?", [numero])
    if (exists.length)
      return NextResponse.json({ error: `Ya existe una vivienda con el número ${numero}. Verifique e intente de nuevo.` }, { status: 409 })

    // Insertar vivienda
    const r = await execute(
      `INSERT INTO viviendas (numero, descripcion, estado, residente_nombre, residente_correo, residente_telefono)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [numero, descripcion || null, estado || "activa", nombre, correo, telefono || null]
    )
    const viviendaId = r.insertId

    // Insertar tinaco
    await execute(
      `INSERT INTO tinacos (vivienda_id, capacidad_litros, nivel_actual_litros, sensor_id, sensor_conectado)
       VALUES (?, ?, ?, ?, 0)`,
      [viviendaId, capacidadLitros || 1500, Math.round((capacidadLitros || 1500) * 0.6),
       `sensor-${numero}`]
    )

    // Crear usuario residente (contraseña por defecto: res123)
    const bcrypt = await import("bcryptjs")
    const hash = await bcrypt.hash("res123", 10)
    await execute(
      `INSERT INTO usuarios (nombre, correo, password_hash, rol, estado, vivienda_id)
       VALUES (?, ?, ?, 'residente', 'activo', ?)`,
      [nombre, correo, hash, viviendaId]
    )

    return NextResponse.json({ ok: true, id: viviendaId, message: `Vivienda ${numero} registrada exitosamente.` }, { status: 201 })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: "Error al crear vivienda" }, { status: 500 })
  }
}
