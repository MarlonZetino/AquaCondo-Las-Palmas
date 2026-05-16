"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { VIVIENDAS, TINACOS, RECIBOS, getTinacoLevelPercent, getLevelTextColor, getLevelColor, formatLiters, type Recibo } from "@/lib/mock-data"
import { Droplets, Download, CheckCircle, Send, Clock, AlertTriangle, BarChart3 } from "lucide-react"
import { cn } from "@/lib/utils"

const estadoConfig = {
  generado: { label: "Generado", color: "text-warning", icon: Clock },
  enviado: { label: "Enviado", color: "text-primary", icon: Send },
  pagado: { label: "Pagado", color: "text-success", icon: CheckCircle },
}

interface PortalResidentePageProps {
  viviendaId: string
}

export function PortalResidentePage({ viviendaId }: PortalResidentePageProps) {
  const vivienda = VIVIENDAS.find(v => v.id === viviendaId) ?? VIVIENDAS[0]
  const tinaco = TINACOS.find(t => t.viviendaId === vivienda.id)
  const recibos = RECIBOS.filter(r => r.viviendaId === vivienda.id).sort((a, b) =>
    b.periodoMes.localeCompare(a.periodoMes)
  )
  const reciboActual = recibos[0]

  const pct = tinaco ? getTinacoLevelPercent(tinaco) : 0
  const isLow = pct <= 20

  return (
    <div className="flex flex-col gap-6">
      {/* Low alert */}
      {isLow && (
        <div className="flex items-center gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <div>
            <p className="text-sm font-semibold">Nivel bajo en su tinaco</p>
            <p className="text-xs mt-0.5 opacity-80">Su tinaco está por debajo del 20% de capacidad. Comuníquese con la administración.</p>
          </div>
        </div>
      )}

      {/* Welcome + tank */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-card">
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground mb-1">Bienvenido/a</p>
            <p className="text-lg font-bold text-foreground">{vivienda.residente.nombre}</p>
            <p className="text-sm text-muted-foreground">{vivienda.numero} — {vivienda.descripcion}</p>
            <div className="mt-3 pt-3 border-t border-border text-xs text-muted-foreground space-y-0.5">
              <p>{vivienda.residente.correo}</p>
              <p>{vivienda.residente.telefono}</p>
            </div>
          </CardContent>
        </Card>

        {tinaco && (
          <Card className="bg-card">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs text-muted-foreground">Nivel actual de su tinaco</p>
                <Droplets className={cn("h-4 w-4", getLevelTextColor(pct))} />
              </div>
              {/* Tank visual */}
              <div className="flex items-end gap-3">
                <div className="relative h-20 w-12 rounded-b-lg border-2 border-border bg-secondary/30 overflow-hidden">
                  <div
                    className="absolute bottom-0 left-0 right-0 transition-all"
                    style={{ height: `${pct}%`, backgroundColor: getLevelColor(pct) }}
                  />
                </div>
                <div>
                  <p className={cn("text-3xl font-bold font-mono", getLevelTextColor(pct))}>{pct}%</p>
                  <p className="text-xs text-muted-foreground">{formatLiters(tinaco.nivelActualLitros)} de {formatLiters(tinaco.capacidadLitros)}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Última lectura: {tinaco.ultimaLectura.toLocaleTimeString("es-GT", { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Current month */}
      {reciboActual && (
        <Card className="bg-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-foreground flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-primary" />
              Consumo del mes actual
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-3 rounded-lg bg-secondary/50">
                <Droplets className="h-5 w-5 text-primary mx-auto mb-1" />
                <p className="text-xl font-bold font-mono text-foreground">{reciboActual.consumoLitros.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Litros</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-secondary/50">
                <p className="text-xl font-bold font-mono text-foreground mt-5 ">Q {reciboActual.montoQuetzales.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground">Monto estimado</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-secondary/50">
                <p className="text-xl font-bold font-mono text-foreground mt-5">Q {reciboActual.tarifaAplicada.toFixed(3)}</p>
                <p className="text-xs text-muted-foreground">Tarifa / litro</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* History */}
      <Card className="bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base text-foreground flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            Historial de recibos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-2">
            {recibos.map(r => {
              const cfg = estadoConfig[r.estado]
              const Icon = cfg.icon
              const [year, month] = r.periodoMes.split("-")
              const fecha = new Date(parseInt(year), parseInt(month) - 1)
              const mesLabel = fecha.toLocaleDateString("es-GT", { month: "long", year: "numeric" })
              return (
                <div key={r.id} className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 border border-border">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground capitalize">{mesLabel}</span>
                      <Badge variant="outline" className={cn("text-[10px]", cfg.color)}>
                        <Icon className="h-2.5 w-2.5 mr-0.5" /> {cfg.label}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{r.consumoLitros.toLocaleString()} L</p>
                  </div>
                  <span className="text-sm font-mono font-bold text-foreground">Q {r.montoQuetzales.toFixed(2)}</span>
                  <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 text-muted-foreground hover:text-foreground">
                    <Download className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
