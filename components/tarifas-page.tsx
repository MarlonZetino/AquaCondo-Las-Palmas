"use client"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DollarSign, Plus, CheckCircle, Clock, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface Tarifa { id_tarifa: number; precio_por_litro: number; fecha_vigencia: string; registrado_por: string }

export function TarifasPage() {
  const [tarifas, setTarifas] = useState<Tarifa[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [precio, setPrecio] = useState("")
  const [fecha, setFecha] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const load = async () => {
    setLoading(true)
    const res = await fetch("/api/tarifas")
    setTarifas(await res.json())
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const handleAgregar = async () => {
    if (!precio || !fecha) { setError("Precio y fecha son requeridos"); return }
    if (isNaN(Number(precio)) || Number(precio) <= 0) { setError("El precio debe ser un número positivo"); return }
    setSaving(true); setError("")
    const res = await fetch("/api/tarifas", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ precioPorLitro: precio, fechaVigencia: fecha }),
    })
    const data = await res.json()
    if (!res.ok) { setError(data.error); setSaving(false); return }
    setSaving(false); setShowForm(false); setPrecio(""); setFecha(""); load()
  }

  const vigente = tarifas[0]
  const consumoEjemplo = 1200

  return (
    <div className="flex flex-col gap-6">
      {vigente && (
        <Card className="bg-card border-primary/20">
          <CardContent className="p-5">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center">
                  <DollarSign className="h-7 w-7 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Tarifa vigente (desde {vigente.fecha_vigencia?.slice(0,10)})</p>
                  <p className="text-3xl font-bold font-mono text-foreground">Q {Number(vigente.precio_por_litro).toFixed(3)}</p>
                  <p className="text-xs text-muted-foreground">por litro</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Recibo estimado ({consumoEjemplo.toLocaleString()} L/mes)</p>
                <p className="text-2xl font-bold font-mono text-foreground">Q {(consumoEjemplo * Number(vigente.precio_por_litro)).toFixed(2)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="bg-card">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base text-foreground flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" /> Historial de Tarifas
            </CardTitle>
            <Button size="sm" onClick={() => setShowForm(!showForm)}
              className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Plus className="h-4 w-4 mr-1" /> Nueva Tarifa
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {showForm && (
            <div className="p-4 rounded-lg bg-secondary/70 border border-border space-y-3">
              <p className="text-sm font-medium text-foreground">Registrar nueva tarifa</p>
              {error && <p className="text-xs text-destructive">{error}</p>}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Precio por litro (Q)</Label>
                  <Input type="number" step="0.001" placeholder="0.050" value={precio}
                    onChange={e => setPrecio(e.target.value)} className="bg-background border-border" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Fecha de vigencia</Label>
                  <Input type="date" value={fecha} onChange={e => setFecha(e.target.value)}
                    className="bg-background border-border" />
                </div>
              </div>
              <p className="text-xs text-muted-foreground">La nueva tarifa aplica a partir del siguiente ciclo de facturación.</p>
              <div className="flex gap-2">
                <Button size="sm" onClick={handleAgregar} disabled={saving}
                  className="bg-primary text-primary-foreground hover:bg-primary/90">
                  {saving ? <><Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" />Guardando...</> : "Guardar"}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setShowForm(false)}>Cancelar</Button>
              </div>
            </div>
          )}
          {loading ? (
            <div className="flex items-center justify-center py-8 text-muted-foreground gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Cargando...
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {tarifas.map((t, i) => (
                <div key={t.id_tarifa} className={cn(
                  "flex items-center gap-3 p-3 rounded-lg border",
                  i === 0 ? "bg-primary/5 border-primary/30" : "bg-secondary/50 border-border opacity-70"
                )}>
                  <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center shrink-0", i===0?"bg-primary/10":"bg-secondary")}>
                    <DollarSign className={cn("h-4 w-4", i===0?"text-primary":"text-muted-foreground")} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-mono font-bold text-foreground">Q {Number(t.precio_por_litro).toFixed(3)} / litro</span>
                      {i === 0 && <span className="text-[10px] text-primary border border-primary/30 rounded px-1.5 py-0.5 flex items-center gap-0.5"><CheckCircle className="h-2.5 w-2.5" /> Vigente</span>}
                    </div>
                    <div className="flex gap-3 mt-0.5 text-xs text-muted-foreground">
                      <span>Desde: {t.fecha_vigencia?.slice(0,10)}</span>
                      <span>Registrado por: {t.registrado_por}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          <p className="text-xs text-muted-foreground pt-2">Solo el administrador puede registrar tarifas. Los cambios aplican al siguiente ciclo de facturación.</p>
        </CardContent>
      </Card>
    </div>
  )
}
