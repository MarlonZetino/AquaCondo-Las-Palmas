import { NextRequest, NextResponse } from "next/server"
import { query, execute } from "@/lib/db"
import { getSession } from "@/lib/auth"

export async function GET() {
  const rows = await query("SELECT * FROM tarifas ORDER BY fecha_vigencia DESC")
  return NextResponse.json(rows)
}

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session || session.rol !== "admin")
    return NextResponse.json({ error: "Acceso denegado. No tiene permisos para esta sección." }, { status: 403 })
  try {
    const { precioPorLitro, fechaVigencia } = await req.json()
    if (!precioPorLitro || !fechaVigencia)
      return NextResponse.json({ error: "Precio y fecha de vigencia son requeridos" }, { status: 400 })
    const r = await execute(
      "INSERT INTO tarifas (precio_por_litro, fecha_vigencia, registrado_por) VALUES (?, ?, ?)",
      [precioPorLitro, fechaVigencia, session.nombre]
    )
    return NextResponse.json({ ok: true, id: r.insertId }, { status: 201 })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: "Error al crear tarifa" }, { status: 500 })
  }
}
