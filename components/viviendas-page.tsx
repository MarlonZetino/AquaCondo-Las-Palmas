"use client"
import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Home, Search, Plus, Pencil, Droplets, Wifi, WifiOff, AlertTriangle, X, Check, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface ViviendaRow {
  id_vivienda: number; numero: string; descripcion: string; estado: string
  residente_nombre: string; residente_correo: string; residente_telefono: string
  id_tinaco: number; capacidad_litros: number; nivel_actual_litros: number
  sensor_conectado: number; nivel_pct: number
}

interface FormState {
  numero: string; descripcion: string; estado: string
  nombre: string; correo: string; telefono: string; capacidadLitros: string
}

function getLevelTextColor(pct: number) {
  if (pct <= 20) return "text-destructive"
  if (pct <= 40) return "text-warning"
  return "text-primary"
}

function ViviendaModal({ mode, initial, onClose, onSaved }: {
  mode: "nueva" | "editar"; initial?: ViviendaRow
  onClose: () => void; onSaved: (msg: string) => void
}) {
  const [form, setForm] = useState<FormState>({
    numero: initial?.numero ?? "",
    descripcion: initial?.descripcion ?? "",
    estado: initial?.estado ?? "activa",
    nombre: initial?.residente_nombre ?? "",
    correo: initial?.residente_correo ?? "",
    telefono: initial?.residente_telefono ?? "",
    capacidadLitros: String(initial?.capacidad_litros ?? 1500),
  })
  const [errors, setErrors] = useState<Partial<FormState>>({})
  const [saving, setSaving] = useState(false)
  const [apiError, setApiError] = useState("")

  const set = (k: keyof FormState, v: string) => {
    setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: undefined }))
  }

  const validate = () => {
    const e: Partial<FormState> = {}
    if (!form.numero.trim()) e.numero = "Requerido"
    if (!form.nombre.trim()) e.nombre = "Requerido"
    if (!form.correo.trim() || !/\S+@\S+\.\S+/.test(form.correo)) e.correo = "Correo inválido (ej: usuario@correo.com)"
    const cap = Number(form.capacidadLitros)
    if (!form.capacidadLitros || isNaN(cap) || cap <= 0) e.capacidadLitros = "Debe ser un número positivo en litros"
    return e
  }

  const handleSave = async () => {
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setSaving(true); setApiError("")
    try {
      const url = mode === "nueva" ? "/api/viviendas" : `/api/viviendas/${initial!.id_vivienda}`
      const res = await fetch(url, {
        method: mode === "nueva" ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          numero: form.numero, descripcion: form.descripcion, estado: form.estado,
          nombre: form.nombre, correo: form.correo, telefono: form.telefono,
          capacidadLitros: Number(form.capacidadLitros),
        }),
      })
      const data = await res.json()
      if (!res.ok) { setApiError(data.error || "Error al guardar"); return }
      onSaved(data.message || "Guardado correctamente.")
    } catch { setApiError("No se pudo conectar con el servidor.") }
    finally { setSaving(false) }
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="bg-card border-border max-w-md">
        <DialogHeader>
          <DialogTitle className="text-foreground flex items-center gap-2">
            <Home className="h-4 w-4 text-primary" />
            {mode === "nueva" ? "Nueva Vivienda" : `Editar ${initial?.numero}`}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-1">
          {apiError && (
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">
              {apiError}
            </div>
          )}
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Datos de la vivienda</p>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Número de vivienda *</Label>
              <Input value={form.numero} onChange={e => set("numero", e.target.value)}
                placeholder="V-49" className={cn("bg-secondary border-border", errors.numero && "border-destructive")} />
              {errors.numero && <p className="text-xs text-destructive">{errors.numero}</p>}
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Estado</Label>
              <Select value={form.estado} onValueChange={v => set("estado", v)}>
                <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="activa">Activa</SelectItem><SelectItem value="inactiva">Inactiva</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Descripción / Ubicación</Label>
            <Input value={form.descripcion} onChange={e => set("descripcion", e.target.value)}
              placeholder="Bloque 1, Nivel 2" className="bg-secondary border-border" />
          </div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mt-2">Datos del propietario</p>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Nombre completo *</Label>
            <Input value={form.nombre} onChange={e => set("nombre", e.target.value)}
              placeholder="Juan García" className={cn("bg-secondary border-border", errors.nombre && "border-destructive")} />
            {errors.nombre && <p className="text-xs text-destructive">{errors.nombre}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Correo electrónico *</Label>
              <Input value={form.correo} onChange={e => set("correo", e.target.value)}
                placeholder="v49@residentes.gt"
                className={cn("bg-secondary border-border", errors.correo && "border-destructive")} />
              {errors.correo && <p className="text-xs text-destructive">{errors.correo}</p>}
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Teléfono</Label>
              <Input value={form.telefono} onChange={e => set("telefono", e.target.value)}
                placeholder="+502 5000 0000" className="bg-secondary border-border" />
            </div>
          </div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mt-2">Tinaco</p>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Capacidad (litros) *</Label>
            <Input value={form.capacidadLitros} onChange={e => set("capacidadLitros", e.target.value)}
              type="number" placeholder="1500"
              className={cn("bg-secondary border-border", errors.capacidadLitros && "border-destructive")} />
            {errors.capacidadLitros && <p className="text-xs text-destructive">{errors.capacidadLitros}</p>}
          </div>
          {mode === "nueva" && (
            <p className="text-xs text-muted-foreground">El usuario residente se creará automáticamente con contraseña <span className="font-mono">res123</span>.</p>
          )}
        </div>
        <DialogFooter className="gap-2">
          <Button variant="ghost" onClick={onClose} className="text-muted-foreground">
            <X className="h-4 w-4 mr-1" /> Cancelar
          </Button>
          <Button onClick={handleSave} disabled={saving}
            className="bg-primary text-primary-foreground hover:bg-primary/90">
            {saving ? <><Loader2 className="h-4 w-4 mr-1 animate-spin" />Guardando...</> : <><Check className="h-4 w-4 mr-1" />{mode === "nueva" ? "Agregar" : "Guardar cambios"}</>}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function ViviendasPage() {
  const [viviendas, setViviendas] = useState<ViviendaRow[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [modal, setModal] = useState<{ mode: "nueva" | "editar"; vivienda?: ViviendaRow } | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/viviendas")
      setViviendas(await res.json())
    } catch { } finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg); setTimeout(() => setSuccessMsg(null), 4000)
  }

  const handleSaved = (msg: string) => { setModal(null); showSuccess(msg); load() }

  const filtered = viviendas.filter(v =>
    v.numero?.toLowerCase().includes(search.toLowerCase()) ||
    v.residente_nombre?.toLowerCase().includes(search.toLowerCase()) ||
    v.residente_correo?.toLowerCase().includes(search.toLowerCase())
  )

  const tinacosBajos = viviendas.filter(v => v.nivel_pct <= 20).length
  const sensoresOffline = viviendas.filter(v => !v.sensor_conectado).length

  return (
    <div className="flex flex-col gap-6">
      {successMsg && (
        <div className="flex items-center gap-3 p-3 rounded-lg bg-success/10 border border-success/30 text-success text-sm">
          <Check className="h-4 w-4 shrink-0" /> {successMsg}
        </div>
      )}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Viviendas Activas", val: viviendas.filter(v=>v.estado==="activa").length, icon: Home, col: "text-primary", bg: "bg-primary/10" },
          { label: "Tinacos",           val: viviendas.length, icon: Droplets, col: "text-primary", bg: "bg-primary/10" },
          { label: "Nivel Bajo (<20%)", val: tinacosBajos,     icon: AlertTriangle, col: "text-destructive", bg: "bg-destructive/10" },
          { label: "Sensores Offline",  val: sensoresOffline,  icon: WifiOff, col: "text-warning", bg: "bg-warning/10" },
        ].map(s => (
          <Card key={s.label} className="bg-card">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center shrink-0", s.bg)}>
                <s.icon className={cn("h-5 w-5", s.col)} />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className="text-xl font-bold font-mono text-foreground">{loading ? "…" : s.val}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-card">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <CardTitle className="text-base text-foreground flex items-center gap-2">
              <Home className="h-4 w-4 text-primary" /> Registro de Viviendas ({filtered.length})
            </CardTitle>
            <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={() => setModal({ mode: "nueva" })}>
              <Plus className="h-4 w-4 mr-1" /> Nueva Vivienda
            </Button>
          </div>
          <div className="relative mt-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Buscar por número, nombre o correo..." value={search}
              onChange={e => setSearch(e.target.value)} className="pl-9 bg-secondary border-border" />
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground gap-2">
              <Loader2 className="h-5 w-5 animate-spin" /> Cargando desde MySQL...
            </div>
          ) : (
            <div className="flex flex-col gap-2 max-h-[60vh] overflow-y-auto pr-1">
              {filtered.length === 0
                ? <p className="text-center text-muted-foreground py-8">No se encontraron viviendas.</p>
                : filtered.map(v => (
                  <div key={v.id_vivienda} className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 border border-border hover:bg-secondary transition-colors">
                    <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <Home className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-foreground font-mono">{v.numero}</span>
                        <span className="text-sm text-foreground truncate">{v.residente_nombre}</span>
                        {v.nivel_pct <= 20 && <Badge variant="outline" className="text-[10px] text-destructive border-destructive/30"><AlertTriangle className="h-2.5 w-2.5 mr-0.5" /> Nivel bajo</Badge>}
                      </div>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-muted-foreground">{v.descripcion}</span>
                        <span className="text-xs text-muted-foreground">{v.residente_correo}</span>
                      </div>
                    </div>
                    {v.id_tinaco && (
                      <div className="text-right shrink-0">
                        <p className={cn("text-sm font-mono font-semibold", getLevelTextColor(v.nivel_pct))}>{v.nivel_pct}%</p>
                        <div className="flex items-center gap-1 justify-end mt-0.5">
                          {v.sensor_conectado ? <Wifi className="h-3 w-3 text-success" /> : <WifiOff className="h-3 w-3 text-destructive" />}
                          <span className="text-xs text-muted-foreground">{v.nivel_actual_litros} L</span>
                        </div>
                      </div>
                    )}
                    <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 text-muted-foreground hover:text-foreground"
                      onClick={() => setModal({ mode: "editar", vivienda: v })}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>
      {modal && <ViviendaModal mode={modal.mode} initial={modal.vivienda} onClose={() => setModal(null)} onSaved={handleSaved} />}
    </div>
  )
}
