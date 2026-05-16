import { NextRequest, NextResponse } from "next/server"
import { query, execute } from "@/lib/db"

export async function GET() {
  const rows = await query(`
    SELECT a.*, v.numero AS vivienda_numero,
           t.capacidad_litros, t.nivel_actual_litros
    FROM alertas a
    JOIN tinacos t ON t.id_tinaco = a.tinaco_id
    JOIN viviendas v ON v.id_vivienda = t.vivienda_id
    ORDER BY a.fecha_hora DESC
    LIMIT 50
  `)
  return NextResponse.json(rows)
}

export async function PATCH(req: NextRequest) {
  const { id } = await req.json()
  await execute(
    "UPDATE alertas SET estado='atendida', fecha_atencion=NOW() WHERE id_alerta=?",
    [id]
  )
  return NextResponse.json({ ok: true })
}
