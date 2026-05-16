"use client"
import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Users, Plus, Pencil, Check, X, Loader2, Shield, User, Wrench } from "lucide-react"
import { cn } from "@/lib/utils"

interface Usuario {
  id_usuario: number; nombre: string; correo: string
  rol: string; estado: string; vivienda_numero?: string
}

const rolConfig: Record<string, { label: string; color: string; icon: any }> = {
  admin:     { label: "Administrador", color: "text-cyan-400",  icon: Shield },
  residente: { label: "Residente",     color: "text-teal-400",  icon: User },
  ti:        { label: "TI",            color: "text-amber-400", icon: Wrench },
}

function UsuarioModal({ initial, onClose, onSaved }: {
  initial?: Usuario; onClose: () => void; onSaved: () => void
}) {
  const isNew = !initial
  const [form, setForm] = useState({
    nombre: initial?.nombre ?? "", correo: initial?.correo ?? "",
    rol: initial?.rol ?? "residente", estado: initial?.estado ?? "activo",
    password: "", confirmPassword: "",
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async () => {
    if (!form.nombre || !form.correo) { setError("Nombre y correo son requeridos"); return }
    if (isNew && !form.password) { setError("La contraseña es requerida para nuevos usuarios"); return }
    if (form.password && form.password !== form.confirmPassword) { setError("Las contraseñas no coinciden"); return }
    setSaving(true); setError("")
    const res = await fetch(isNew ? "/api/usuarios" : `/api/usuarios/${initial!.id_usuario}`, {
      method: isNew ? "POST" : "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre: form.nombre, correo: form.correo, rol: form.rol, estado: form.estado, newPassword: form.password || undefined }),
    })
    const data = await res.json()
    if (!res.ok) { setError(data.error || "Error al guardar"); setSaving(false); return }
    setSaving(false); onSaved()
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="bg-card border-border max-w-md">
        <DialogHeader>
          <DialogTitle className="text-foreground flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" />
            {isNew ? "Nuevo Usuario" : `Editar: ${initial?.nombre}`}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-1">
          {error && <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">{error}</div>}
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Nombre completo *</Label>
            <Input value={form.nombre} onChange={e => set("nombre", e.target.value)} placeholder="Juan García" className="bg-secondary border-border" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Correo electrónico *</Label>
            <Input value={form.correo} onChange={e => set("correo", e.target.value)} placeholder="usuario@correo.com" className="bg-secondary border-border" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Rol</Label>
              <Select value={form.rol} onValueChange={v => set("rol", v)}>
                <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Administrador</SelectItem>
                  <SelectItem value="residente">Residente</SelectItem>
                  <SelectItem value="ti">TI / Infraestructura</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Estado</Label>
              <Select value={form.estado} onValueChange={v => set("estado", v)}>
                <SelectTrigger className="bg-secondary border-border"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="activo">Activo</SelectItem>
                  <SelectItem value="inactivo">Inactivo</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mt-2">{isNew ? "Contraseña *" : "Nueva contraseña (dejar vacío para no cambiar)"}</p>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Contraseña</Label>
              <Input type="password" value={form.password} onChange={e => set("password", e.target.value)} placeholder="••••••••" className="bg-secondary border-border" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Confirmar</Label>
              <Input type="password" value={form.confirmPassword} onChange={e => set("confirmPassword", e.target.value)} placeholder="••••••••" className="bg-secondary border-border" />
            </div>
          </div>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="ghost" onClick={onClose} className="text-muted-foreground"><X className="h-4 w-4 mr-1" /> Cancelar</Button>
          <Button onClick={handleSave} disabled={saving} className="bg-primary text-primary-foreground hover:bg-primary/90">
            {saving ? <><Loader2 className="h-4 w-4 mr-1 animate-spin" />Guardando...</> : <><Check className="h-4 w-4 mr-1" />{isNew ? "Crear" : "Guardar"}</>}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState<{ usuario?: Usuario } | null>(null)
  const [search, setSearch] = useState("")

  const load = async () => {
    setLoading(true)
    const res = await fetch("/api/usuarios")
    if (res.ok) setUsuarios(await res.json())
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const filtered = usuarios.filter(u =>
    u.nombre.toLowerCase().includes(search.toLowerCase()) ||
    u.correo.toLowerCase().includes(search.toLowerCase()) ||
    u.rol.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-3 gap-4">
        {(["admin","residente","ti"] as const).map(rol => {
          const cfg = rolConfig[rol]
          return (
            <Card key={rol} className="bg-card">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <cfg.icon className={cn("h-5 w-5", cfg.color)} />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{cfg.label}es</p>
                  <p className="text-xl font-bold font-mono text-foreground">
                    {loading ? "…" : usuarios.filter(u=>u.rol===rol).length}
                  </p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card className="bg-card">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <CardTitle className="text-base text-foreground flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" /> Usuarios del Sistema ({filtered.length})
            </CardTitle>
            <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={() => setModal({})}>
              <Plus className="h-4 w-4 mr-1" /> Nuevo Usuario
            </Button>
          </div>
          <div className="relative mt-2">
            <Input placeholder="Buscar por nombre, correo o rol..." value={search}
              onChange={e => setSearch(e.target.value)} className="bg-secondary border-border" />
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground gap-2">
              <Loader2 className="h-5 w-5 animate-spin" /> Cargando usuarios...
            </div>
          ) : (
            <div className="flex flex-col gap-2 max-h-[60vh] overflow-y-auto pr-1">
              {filtered.map(u => {
                const cfg = rolConfig[u.rol] || rolConfig.residente
                return (
                  <div key={u.id_usuario} className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 border border-border hover:bg-secondary transition-colors">
                    <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <cfg.icon className={cn("h-4 w-4", cfg.color)} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-foreground">{u.nombre}</span>
                        <Badge variant="outline" className={cn("text-[10px]", cfg.color)}>{cfg.label}</Badge>
                        {u.vivienda_numero && <span className="text-xs font-mono text-muted-foreground">{u.vivienda_numero}</span>}
                        {u.estado === "inactivo" && <Badge variant="outline" className="text-[10px] text-muted-foreground">Inactivo</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{u.correo}</p>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 text-muted-foreground hover:text-foreground"
                      onClick={() => setModal({ usuario: u })}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
      {modal !== null && (
        <UsuarioModal initial={modal.usuario} onClose={() => setModal(null)}
          onSaved={() => { setModal(null); load() }} />
      )}
    </div>
  )
}
