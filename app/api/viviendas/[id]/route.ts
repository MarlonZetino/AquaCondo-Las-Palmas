import { NextRequest, NextResponse } from "next/server"
import { query, execute } from "@/lib/db"
import { getSession } from "@/lib/auth"

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession()
  if (!session || session.rol !== "admin")
    return NextResponse.json({ error: "Acceso denegado." }, { status: 403 })

  try {
    const { numero, descripcion, estado, nombre, correo, telefono, capacidadLitros } = await req.json()
    await execute(
      `UPDATE viviendas SET numero=?, descripcion=?, estado=?,
       residente_nombre=?, residente_correo=?, residente_telefono=?
       WHERE id_vivienda=?`,
      [numero, descripcion || null, estado, nombre, correo, telefono || null, params.id]
    )
    if (capacidadLitros) {
      await execute(
        "UPDATE tinacos SET capacidad_litros=? WHERE vivienda_id=?",
        [capacidadLitros, params.id]
      )
    }
    // Sync usuario residente
    await execute(
      "UPDATE usuarios SET nombre=?, correo=? WHERE vivienda_id=? AND rol='residente'",
      [nombre, correo, params.id]
    )
    return NextResponse.json({ ok: true, message: `Vivienda ${numero} actualizada correctamente.` })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: "Error al actualizar vivienda" }, { status: 500 })
  }
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const rows = await query(
    `SELECT v.*, t.id_tinaco, t.capacidad_litros, t.nivel_actual_litros, t.sensor_conectado,
            ROUND(t.nivel_actual_litros / t.capacidad_litros * 100) AS nivel_pct
     FROM viviendas v LEFT JOIN tinacos t ON t.vivienda_id = v.id_vivienda
     WHERE v.id_vivienda = ? LIMIT 1`,
    [params.id]
  )
  if (!rows.length) return NextResponse.json({ error: "No encontrado" }, { status: 404 })
  return NextResponse.json(rows[0])
}
