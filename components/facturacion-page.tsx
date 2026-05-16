"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RECIBOS, VIVIENDAS, TARIFA_VIGENTE, type Recibo } from "@/lib/mock-data"
import { FileText, Send, CheckCircle, Clock, DollarSign, Droplets, Download } from "lucide-react"
import { cn } from "@/lib/utils"

const MESES = [
  { value: "2026-04", label: "Abril 2026" },
  { value: "2026-03", label: "Marzo 2026" },
  { value: "2026-02", label: "Febrero 2026" },
]

const estadoConfig = {
  generado: { label: "Generado", color: "text-warning", bg: "bg-warning/10", border: "border-warning/30", icon: Clock },
  enviado: { label: "Enviado", color: "text-primary", bg: "bg-primary/10", border: "border-primary/30", icon: Send },
  pagado: { label: "Pagado", color: "text-success", bg: "bg-success/10", border: "border-success/30", icon: CheckCircle },
}

function ReciboRow({ recibo }: { recibo: Recibo }) {
  const vivienda = VIVIENDAS.find(v => v.id === recibo.viviendaId)
  const cfg = estadoConfig[recibo.estado]
  const Icon = cfg.icon

  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 border border-border">
      <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center shrink-0", cfg.bg)}>
        <FileText className={cn("h-4 w-4", cfg.color)} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-mono font-semibold text-foreground">{vivienda?.numero}</span>
          <span className="text-sm text-foreground truncate">{vivienda?.residente.nombre}</span>
        </div>
        <div className="flex items-center gap-3 mt-0.5">
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <Droplets className="h-3 w-3" /> {recibo.consumoLitros.toLocaleString()} L
          </span>
          <span className="text-xs text-muted-foreground">Q {recibo.tarifaAplicada}/L</span>
        </div>
      </div>
      <div className="text-right shrink-0">
        <p className="text-sm font-bold font-mono text-foreground">Q {recibo.montoQuetzales.toFixed(2)}</p>
        <Badge variant="outline" className={cn("text-[10px] mt-0.5", cfg.color, cfg.border)}>
          <Icon className="h-2.5 w-2.5 mr-0.5" /> {cfg.label}
        </Badge>
      </div>
      <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 text-muted-foreground hover:text-foreground">
        <Download className="h-3.5 w-3.5" />
      </Button>
    </div>
  )
}

export function FacturacionPage() {
  const [mesFiltro, setMesFiltro] = useState("2026-04")
  const [estadoFiltro, setEstadoFiltro] = useState<string>("todos")

  const recibosMes = RECIBOS.filter(r => r.periodoMes === mesFiltro)
  const recibosFiltrados = estadoFiltro === "todos" ? recibosMes
    : recibosMes.filter(r => r.estado === estadoFiltro)

  const totalMonto = recibosMes.reduce((s, r) => s + r.montoQuetzales, 0)
  const totalConsumo = recibosMes.reduce((s, r) => s + r.consumoLitros, 0)
  const generados = recibosMes.filter(r => r.estado === "generado").length
  const enviados = recibosMes.filter(r => r.estado === "enviado").length
  const pagados = recibosMes.filter(r => r.estado === "pagado").length

  return (
    <div className="flex flex-col gap-6">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <DollarSign className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total del Mes</p>
              <p className="text-xl font-bold font-mono text-foreground">Q {totalMonto.toFixed(0)}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <Droplets className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Consumo Total</p>
              <p className="text-xl font-bold font-mono text-foreground">{(totalConsumo / 1000).toFixed(1)}k L</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-success/10 flex items-center justify-center shrink-0">
              <CheckCircle className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Pagados</p>
              <p className="text-xl font-bold font-mono text-foreground">{pagados} / {recibosMes.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-warning/10 flex items-center justify-center shrink-0">
              <Clock className="h-5 w-5 text-warning" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Pendientes</p>
              <p className="text-xl font-bold font-mono text-foreground">{generados + enviados}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Controls + list */}
      <Card className="bg-card">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <CardTitle className="text-base text-foreground flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              Recibos del Período
            </CardTitle>
            <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Send className="h-4 w-4 mr-1" /> Generar y Enviar Todos
            </Button>
          </div>
          <div className="flex gap-3 mt-2 flex-wrap">
            <Select value={mesFiltro} onValueChange={setMesFiltro}>
              <SelectTrigger className="w-44 bg-secondary border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MESES.map(m => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={estadoFiltro} onValueChange={setEstadoFiltro}>
              <SelectTrigger className="w-40 bg-secondary border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los estados</SelectItem>
                <SelectItem value="generado">Generado</SelectItem>
                <SelectItem value="enviado">Enviado</SelectItem>
                <SelectItem value="pagado">Pagado</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-2 max-h-[60vh] overflow-y-auto pr-1">
            {recibosFiltrados.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No hay recibos en este período.</p>
            ) : (
              recibosFiltrados.map(r => <ReciboRow key={r.id} recibo={r} />)
            )}
          </div>
          <div className="mt-3 pt-3 border-t border-border flex items-center justify-between text-sm text-muted-foreground">
            <span>Tarifa vigente: <span className="font-mono text-foreground">Q {TARIFA_VIGENTE.precioPorLitro}/litro</span></span>
            <span>{recibosFiltrados.length} recibos</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
