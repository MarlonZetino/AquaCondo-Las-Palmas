"use client"
import { useState } from "react"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar, type Page } from "@/components/app-sidebar"
import { DashboardPage } from "@/components/dashboard-page"
import { StatisticsPage } from "@/components/statistics-page"
import { AlertsPage } from "@/components/alerts-page"
import { ViviendasPage } from "@/components/viviendas-page"
import { FacturacionPage } from "@/components/facturacion-page"
import { TarifasPage } from "@/components/tarifas-page"
import { UsuariosPage } from "@/components/usuarios-page"
import { PortalResidentePage } from "@/components/portal-residente-page"
import { LoginPage } from "@/components/login-page"
import { Separator } from "@/components/ui/separator"
import { Droplets } from "lucide-react"

const pageTitles: Record<Page, string> = {
  dashboard: "Panel Principal",
  statistics: "Estadísticas",
  alerts: "Alertas",
  viviendas: "Viviendas y Tinacos",
  facturacion: "Facturación",
  tarifas: "Tarifas",
  usuarios: "Usuarios del Sistema",
  "portal-residente": "Mi Consumo",
}

interface Session {
  id: number; nombre: string; correo: string
  rol: "admin" | "residente" | "ti"; viviendaId?: number
}

export default function Home() {
  const [session, setSession] = useState<Session | null>(null)
  const [currentPage, setCurrentPage] = useState<Page>("dashboard")

  const handleLogin = (s: any) => {
    setSession(s)
    setCurrentPage(s.rol === "residente" ? "portal-residente" : "dashboard")
  }

  const handleLogout = async () => {
    await fetch("/api/auth", { method: "DELETE" })
    setSession(null)
    setCurrentPage("dashboard")
  }

  if (!session) return <LoginPage onLogin={handleLogin} />

  return (
    <SidebarProvider>
      <AppSidebar currentPage={currentPage} onNavigate={setCurrentPage}
        userRole={session.rol} userName={session.nombre} onLogout={handleLogout} />
      <SidebarInset>
        <header className="flex h-14 items-center gap-3 border-b border-border px-4">
          <SidebarTrigger className="text-muted-foreground" />
          <Separator orientation="vertical" className="h-5 bg-border" />
          <div className="flex items-center gap-2">
            <Droplets className="h-4 w-4 text-primary" />
            <h1 className="text-sm font-semibold text-foreground">{pageTitles[currentPage]}</h1>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs text-muted-foreground font-mono hidden sm:inline">
              {new Date().toLocaleDateString("es-GT", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </span>
            <div className="h-2 w-2 rounded-full bg-success" title="Conectado a MySQL" />
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4 md:p-6">
          {currentPage === "dashboard"         && <DashboardPage />}
          {currentPage === "statistics"        && <StatisticsPage />}
          {currentPage === "alerts"            && <AlertsPage />}
          {currentPage === "viviendas"         && <ViviendasPage />}
          {currentPage === "facturacion"       && <FacturacionPage />}
          {currentPage === "tarifas"           && <TarifasPage />}
          {currentPage === "usuarios"          && <UsuariosPage />}
          {currentPage === "portal-residente"  && <PortalResidentePage viviendaId={String(session.viviendaId ?? 1)} />}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
