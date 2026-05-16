"use client"
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarSeparator } from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { Droplets, LayoutDashboard, BarChart3, Bell, Waves, Home, FileText, DollarSign, LogOut, User, Users, Wrench } from "lucide-react"

export type Page = "dashboard" | "statistics" | "alerts" | "viviendas" | "facturacion" | "tarifas" | "usuarios" | "portal-residente"

interface AppSidebarProps {
  currentPage: Page; onNavigate: (page: Page) => void
  userRole: "admin" | "residente" | "ti"; userName: string; onLogout: () => void
}

const adminNav = [
  { id: "dashboard" as Page, label: "Panel Principal", icon: LayoutDashboard },
  { id: "viviendas" as Page, label: "Viviendas", icon: Home },
  { id: "facturacion" as Page, label: "Facturación", icon: FileText },
  { id: "tarifas" as Page, label: "Tarifas", icon: DollarSign },
  { id: "usuarios" as Page, label: "Usuarios", icon: Users },
  { id: "statistics" as Page, label: "Estadísticas", icon: BarChart3 },
  { id: "alerts" as Page, label: "Alertas", icon: Bell },
]
const residenteNav = [{ id: "portal-residente" as Page, label: "Mi Consumo", icon: Droplets }]
const tiNav = [
  { id: "dashboard" as Page, label: "Panel Principal", icon: LayoutDashboard },
  { id: "alerts" as Page, label: "Alertas", icon: Bell },
]

export function AppSidebar({ currentPage, onNavigate, userRole, userName, onLogout }: AppSidebarProps) {
  const navItems = userRole === "residente" ? residenteNav : userRole === "ti" ? tiNav : adminNav

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
            <Droplets className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-sidebar-foreground tracking-tight">AquaCondo</h1>
            <p className="text-xs text-sidebar-foreground/60">Insight v3 · MySQL</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarSeparator />
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map(item => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton isActive={currentPage === item.id}
                    onClick={() => onNavigate(item.id)} tooltip={item.label}>
                    <item.icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4">
        <SidebarSeparator className="mb-3" />
        <div className="flex items-center gap-2 mb-2">
          <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <User className="h-3.5 w-3.5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-sidebar-foreground truncate">{userName}</p>
            <p className="text-[10px] text-sidebar-foreground/50 capitalize">{userRole}</p>
          </div>
          <button onClick={onLogout} className="text-sidebar-foreground/40 hover:text-sidebar-foreground transition-colors" title="Cerrar sesión">
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="flex items-center gap-2 text-xs text-sidebar-foreground/40">
          <Waves className="h-3 w-3" /><span>v3.0 · db_aquacondo</span>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
