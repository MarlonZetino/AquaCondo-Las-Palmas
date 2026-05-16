"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { ALERTAS, ALERT_RULES, type Alerta, type AlertaRule } from "@/lib/mock-data"
import { AlertTriangle, Bell, BellOff, CheckCircle, Droplets, Mail, Shield, Zap, Info, Wifi } from "lucide-react"
import { cn } from "@/lib/utils"
import { getTimeAgo } from "@/lib/mock-data"

const severityConfig = {
  critical: { color: "text-destructive", bg: "bg-destructive/10", borderColor: "border-destructive/30", label: "Crítico", icon: AlertTriangle },
  warning: { color: "text-warning", bg: "bg-warning/10", borderColor: "border-warning/30", label: "Advertencia", icon: Zap },
  info: { color: "text-primary", bg: "bg-primary/10", borderColor: "border-primary/30", label: "Info", icon: Info },
}

const typeLabels: Record<string, string> = {
  nivel_bajo: "Nivel Bajo",
  posible_fuga: "Posible Fuga",
  sensor_offline: "Sensor Offline",
  consumo_excesivo: "Consumo Excesivo",
}

function AlertItem({ alert, onAcknowledge }: { alert: Alerta; onAcknowledge: (id: string) => void }) {
  const config = severityConfig[alert.severity]
  const Icon = config.icon
  return (
    <div className={cn(
      "flex items-start gap-3 p-3 rounded-lg border transition-colors",
      alert.acknowledged ? "bg-secondary/50 border-border opacity-60" : `${config.bg} ${config.borderColor}`
    )}>
      <div className={cn("mt-0.5 shrink-0", config.color)}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="outline" className={cn("text-xs", config.color, config.borderColor)}>{config.label}</Badge>
          <Badge variant="outline" className="text-xs text-muted-foreground border-border">{typeLabels[alert.type]}</Badge>
          <span className="text-xs font-mono text-muted-foreground">{alert.viviendaNumero}</span>
        </div>
        <p className="text-sm text-foreground mt-1">{alert.message}</p>
        <p className="text-xs text-muted-foreground mt-1">{getTimeAgo(alert.timestamp)}</p>
      </div>
      {!alert.acknowledged && (
        <Button variant="ghost" size="sm" className="shrink-0 text-muted-foreground hover:text-foreground"
          onClick={() => onAcknowledge(alert.id)}>
          <CheckCircle className="h-4 w-4 mr-1" /> Confirmar
        </Button>
      )}
    </div>
  )
}

function AlertRuleItem({ rule, onToggle }: { rule: AlertaRule; onToggle: (id: string) => void }) {
  const icon = rule.type === "nivel_bajo" ? <Droplets className="h-4 w-4 text-primary" />
    : rule.type === "sensor_offline" ? <Wifi className="h-4 w-4 text-warning" />
    : <Zap className="h-4 w-4 text-warning" />
  return (
    <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 border border-border">
      <div className="flex items-center gap-3 min-w-0">
        <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">{icon}</div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground truncate">{rule.name}</p>
          <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
            <span>Umbral: {rule.threshold}{rule.type === "nivel_bajo" ? "%" : "h"}</span>
            {rule.notifyEmail && <span className="flex items-center gap-0.5"><Mail className="h-3 w-3" /> Email</span>}
          </div>
        </div>
      </div>
      <Switch checked={rule.enabled} onCheckedChange={() => onToggle(rule.id)} />
    </div>
  )
}

export function AlertsPage() {
  const [alerts, setAlerts] = useState<Alerta[]>(ALERTAS)
  const [rules, setRules] = useState<AlertaRule[]>(ALERT_RULES)
  const [showAcknowledged, setShowAcknowledged] = useState(true)

  const handleAcknowledge = (id: string) => setAlerts(prev => prev.map(a => a.id === id ? { ...a, acknowledged: true } : a))
  const handleToggleRule = (id: string) => setRules(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r))

  const unacknowledged = alerts.filter(a => !a.acknowledged)
  const acknowledged = alerts.filter(a => a.acknowledged)
  const displayedAlerts = showAcknowledged ? alerts : unacknowledged

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-destructive/10 flex items-center justify-center shrink-0">
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Sin Confirmar</p>
              <p className="text-xl font-bold font-mono text-foreground">{unacknowledged.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-success/10 flex items-center justify-center shrink-0">
              <CheckCircle className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Confirmadas</p>
              <p className="text-xl font-bold font-mono text-foreground">{acknowledged.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Reglas Activas</p>
              <p className="text-xl font-bold font-mono text-foreground">{rules.filter(r => r.enabled).length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base text-foreground flex items-center gap-2">
              <Bell className="h-4 w-4 text-primary" /> Historial de Alertas
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => setShowAcknowledged(!showAcknowledged)}
              className="text-muted-foreground">
              {showAcknowledged
                ? <><BellOff className="h-4 w-4 mr-1" /> Ocultar confirmadas</>
                : <><Bell className="h-4 w-4 mr-1" /> Mostrar todas</>
              }
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-2">
            {displayedAlerts.length === 0
              ? <div className="text-center text-muted-foreground py-8">No hay alertas pendientes</div>
              : displayedAlerts
                  .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
                  .map(alert => <AlertItem key={alert.id} alert={alert} onAcknowledge={handleAcknowledge} />)
            }
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base text-foreground flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" /> Reglas de Alerta (RN-003)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3">
            {rules.map(rule => <AlertRuleItem key={rule.id} rule={rule} onToggle={handleToggleRule} />)}
          </div>
          <Separator className="my-4 bg-border" />
          <p className="text-xs text-muted-foreground">
            Las alertas se verifican en cada ciclo de lectura de sensores. El umbral de nivel bajo está fijado en 20% según RN-003 del DERCAS.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
