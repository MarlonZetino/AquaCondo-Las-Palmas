"use client"
import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Droplets, Lock, Mail, AlertCircle, Loader2 } from "lucide-react"

interface LoginPageProps {
  onLogin: (session: { rol: string; nombre: string; viviendaId?: number }) => void
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const [correo, setCorreo] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!correo || !password) { setError("Ingrese correo y contraseña."); return }
    setLoading(true); setError("")
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ correo, password }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || "Error al iniciar sesión"); return }
      onLogin(data.session)
    } catch {
      setError("No se pudo conectar con el servidor.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
            <Droplets className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">AquaCondo</h1>
          <p className="text-sm text-muted-foreground">Insight — Residencial Las Palmas</p>
        </div>

        <Card className="bg-card border-border">
          <CardHeader className="pb-4">
            <CardTitle className="text-base text-foreground">Iniciar sesión</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">
                <AlertCircle className="h-4 w-4 shrink-0" />{error}
              </div>
            )}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Correo electrónico</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input type="email" placeholder="usuario@correo.com" value={correo}
                  onChange={e => setCorreo(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleSubmit()}
                  className="pl-9 bg-secondary border-border" />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Contraseña</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input type="password" placeholder="••••••••" value={password}
                  onChange={e => setPassword(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleSubmit()}
                  className="pl-9 bg-secondary border-border" />
              </div>
            </div>
            <Button onClick={handleSubmit} disabled={loading}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
              {loading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Verificando...</> : "Ingresar"}
            </Button>
          </CardContent>
        </Card>

        <div className="text-xs text-muted-foreground text-center space-y-1 bg-secondary/50 rounded-lg p-3 border border-border">
          <p className="font-medium text-foreground">Cuentas demo (MySQL)</p>
          <p>admin@aquacondo.gt / <span className="font-mono">admin123</span></p>
          <p>v01@residentes.gt / <span className="font-mono">res123</span></p>
          <p>ti@aquacondo.gt / <span className="font-mono">ti123</span></p>
        </div>
      </div>
    </div>
  )
}
