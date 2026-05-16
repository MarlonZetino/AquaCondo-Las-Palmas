"use client"

import { Card, CardContent } from "@/components/ui/card"
import { TINACOS, ALERTAS, RECIBOS, VIVIENDAS, getTinacoLevelPercent, getLevelColor, getLevelTextColor, formatLiters } from "@/lib/mock-data"
import { Droplets, Home, AlertTriangle, DollarSign, Wifi, WifiOff, FileText } from "lucide-react"
import { cn } from "@/lib/utils"

function MiniTankBar({ pct }: { pct: number }) {
  return (
    <div className="relative h-2 w-full rounded-full bg-secondary overflow-hidden">
      <div className="absolute left-0 top-0 h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: getLevelColor(pct) }} />
    </div>
  )
}

export function DashboardPage() {
  const unackedAlerts = ALERTAS.filter(a => !a.acknowledged).length
  const tinacosBajos = TINACOS.filter(t => getTinacoLevelPercent(t) <= 20)
  const sensoresOffline = TINACOS.filter(t => !t.sensorConectado).length
  const avgLevel = Math.round(TINACOS.reduce((acc, t) => acc + getTinacoLevelPercent(t), 0) / TINACOS.length)

  const recibosMesActual = RECIBOS.filter(r => r.periodoMes === "2026-04")
  const totalMes = recibosMesActual.reduce((s, r) => s + r.montoQuetzales, 0)
  const pagados = recibosMesActual.filter(r => r.estado === "pagado").length

  // Top 5 consumers current month
  const topConsumidores = [...recibosMesActual]
    .sort((a, b) => b.consumoLitros - a.consumoLitros)
    .slice(0, 5)

  return (
    <div className="flex flex-col gap-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <Droplets className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Nivel Promedio</p>
              <p className="text-xl font-bold font-mono text-foreground">{avgLevel}%</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-secondary flex items-center justify-center shrink-0">
              <Home className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Viviendas</p>
              <p className="text-xl font-bold font-mono text-foreground">{VIVIENDAS.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-destructive/10 flex items-center justify-center shrink-0">
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Alertas Activas</p>
              <p className="text-xl font-bold font-mono text-foreground">{unackedAlerts}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-success/10 flex items-center justify-center shrink-0">
              <DollarSign className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Facturado Abr</p>
              <p className="text-xl font-bold font-mono text-foreground">Q {(totalMes / 1000).toFixed(1)}k</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tinacos con nivel bajo */}
        <Card className="bg-card">
          <CardContent className="p-5">
            <h2 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              Tinacos con Nivel Bajo (&lt;20%)
            </h2>
            {tinacosBajos.length === 0 ? (
              <p className="text-sm text-muted-foreground">Todos los tinacos están en niveles adecuados.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {tinacosBajos.map(t => {
                  const v = VIVIENDAS.find(vv => vv.id === t.viviendaId)
                  const pct = getTinacoLevelPercent(t)
                  return (
                    <div key={t.id}>
                      <div className="flex items-center justify-between mb-1">
                        <div>
                          <span className="text-xs font-mono font-semibold text-foreground">{v?.numero}</span>
                          <span className="text-xs text-muted-foreground ml-2">{v?.residente.nombre}</span>
                        </div>
                        <span className={cn("text-xs font-mono font-semibold", getLevelTextColor(pct))}>{pct}%</span>
                      </div>
                      <MiniTankBar pct={pct} />
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top consumidores */}
        <Card className="bg-card">
          <CardContent className="p-5">
            <h2 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
              <Droplets className="h-4 w-4 text-primary" />
              Top 5 Consumidores — Abril 2026
            </h2>
            <div className="flex flex-col gap-3">
              {topConsumidores.map((r, i) => {
                const v = VIVIENDAS.find(vv => vv.id === r.viviendaId)
                const maxConsumo = topConsumidores[0].consumoLitros
                const pct = Math.round((r.consumoLitros / maxConsumo) * 100)
                return (
                  <div key={r.id}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground w-4">{i + 1}</span>
                        <span className="text-xs font-mono text-foreground">{v?.numero}</span>
                        <span className="text-xs text-muted-foreground truncate max-w-28">{v?.residente.nombre}</span>
                      </div>
                      <span className="text-xs font-mono text-foreground shrink-0">{formatLiters(r.consumoLitros)}</span>
                    </div>
                    <MiniTankBar pct={pct} />
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Facturacion status */}
        <Card className="bg-card">
          <CardContent className="p-5">
            <h2 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              Estado de Facturación — Abril 2026
            </h2>
            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                { label: "Generados", count: recibosMesActual.filter(r=>r.estado==="generado").length, color: "text-warning" },
                { label: "Enviados", count: recibosMesActual.filter(r=>r.estado==="enviado").length, color: "text-primary" },
                { label: "Pagados", count: pagados, color: "text-success" },
              ].map(item => (
                <div key={item.label} className="p-3 rounded-lg bg-secondary/50">
                  <p className={cn("text-2xl font-bold font-mono", item.color)}>{item.count}</p>
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-border">
              <MiniTankBar pct={Math.round((pagados / recibosMesActual.length) * 100)} />
              <p className="text-xs text-muted-foreground mt-1">{pagados} de {recibosMesActual.length} recibos pagados</p>
            </div>
          </CardContent>
        </Card>

        {/* Sensor status */}
        <Card className="bg-card">
          <CardContent className="p-5">
            <h2 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
              <Wifi className="h-4 w-4 text-primary" />
              Estado de Sensores IoT
            </h2>
            <div className="grid grid-cols-2 gap-3 text-center mb-4">
              <div className="p-3 rounded-lg bg-success/10">
                <Wifi className="h-5 w-5 text-success mx-auto mb-1" />
                <p className="text-2xl font-bold font-mono text-success">{TINACOS.length - sensoresOffline}</p>
                <p className="text-xs text-muted-foreground">Conectados</p>
              </div>
              <div className="p-3 rounded-lg bg-destructive/10">
                <WifiOff className="h-5 w-5 text-destructive mx-auto mb-1" />
                <p className="text-2xl font-bold font-mono text-destructive">{sensoresOffline}</p>
                <p className="text-xs text-muted-foreground">Offline</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Última sincronización: {new Date().toLocaleTimeString("es-GT", { hour: "2-digit", minute: "2-digit" })}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
