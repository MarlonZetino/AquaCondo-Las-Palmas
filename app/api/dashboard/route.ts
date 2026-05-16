import { NextResponse } from "next/server"
import { query } from "@/lib/db"

export async function GET() {
  const [stats] = await query<any>(`
    SELECT
      (SELECT COUNT(*) FROM viviendas WHERE estado='activa') AS total_viviendas,
      (SELECT COUNT(*) FROM tinacos WHERE sensor_conectado=1) AS sensores_online,
      (SELECT COUNT(*) FROM tinacos WHERE sensor_conectado=0) AS sensores_offline,
      (SELECT COUNT(*) FROM tinacos WHERE ROUND(nivel_actual_litros/capacidad_litros*100) <= 20) AS tinacos_bajos,
      (SELECT COUNT(*) FROM alertas WHERE estado='activa') AS alertas_activas,
      (SELECT ROUND(AVG(nivel_actual_litros/capacidad_litros*100)) FROM tinacos) AS nivel_promedio,
      (SELECT COALESCE(SUM(monto_quetzales),0) FROM recibos WHERE periodo_mes=DATE_FORMAT(NOW(),'%Y-%m')) AS total_facturado_mes,
      (SELECT COUNT(*) FROM recibos WHERE periodo_mes=DATE_FORMAT(NOW(),'%Y-%m') AND estado='pagado') AS recibos_pagados,
      (SELECT COUNT(*) FROM recibos WHERE periodo_mes=DATE_FORMAT(NOW(),'%Y-%m')) AS recibos_total
  `)

  const tinacosBajos = await query<any>(`
    SELECT v.numero, v.residente_nombre, t.nivel_actual_litros, t.capacidad_litros,
           ROUND(t.nivel_actual_litros/t.capacidad_litros*100) AS nivel_pct
    FROM tinacos t JOIN viviendas v ON v.id_vivienda=t.vivienda_id
    WHERE ROUND(t.nivel_actual_litros/t.capacidad_litros*100) <= 20
    ORDER BY nivel_pct ASC LIMIT 10
  `)

  const topConsumo = await query<any>(`
    SELECT v.numero, v.residente_nombre, r.consumo_litros
    FROM recibos r JOIN viviendas v ON v.id_vivienda=r.vivienda_id
    WHERE r.periodo_mes=DATE_FORMAT(NOW(),'%Y-%m')
    ORDER BY r.consumo_litros DESC LIMIT 5
  `)

  return NextResponse.json({ stats, tinacosBajos, topConsumo })
}
