// ============================================================
// AquaCondo – Insight  |  Mock Data  (DERCAS v1.0)
// Condominio Residencial Las Palmas — 48 viviendas
// ============================================================

export type UserRole = "admin" | "residente" | "ti"

export interface Usuario {
  id: string
  nombre: string
  correo: string
  rol: UserRole
  estado: "activo" | "inactivo"
  viviendaId?: string
}

export interface Residente {
  id: string
  nombre: string
  correo: string
  telefono?: string
  viviendaId: string
}

export interface Vivienda {
  id: string
  numero: string
  descripcion: string
  estado: "activa" | "inactiva"
  residente: Residente
}

export interface Tinaco {
  id: string
  viviendaId: string
  capacidadLitros: number
  nivelActualLitros: number
  sensorId?: string
  sensorConectado: boolean
  ultimaLectura: Date
}

export interface Lectura {
  id: string
  tinacoId: string
  nivelLitros: number
  fechaHora: Date
  fuente: "sensor" | "manual"
}

export interface Tarifa {
  id: string
  precioPorLitro: number
  fechaVigencia: Date
  registradoPor: string
}

export interface Recibo {
  id: string
  viviendaId: string
  periodoMes: string
  consumoLitros: number
  tarifaAplicada: number
  montoQuetzales: number
  fechaGeneracion: Date
  estado: "generado" | "enviado" | "pagado"
}

export interface Alerta {
  id: string
  type: "nivel_bajo" | "posible_fuga" | "sensor_offline" | "consumo_excesivo"
  severity: "critical" | "warning" | "info"
  message: string
  tinacoId: string
  viviendaNumero: string
  timestamp: Date
  acknowledged: boolean
}

export interface AlertaRule {
  id: string
  name: string
  type: "nivel_bajo" | "posible_fuga" | "sensor_offline"
  threshold: number
  enabled: boolean
  notifyEmail: boolean
}

export interface ConsumoRegistro {
  id: string
  tinacoId: string
  date: string
  litersConsumed: number
}

// ── Deterministic pseudo-random ──────────────────────────────
function seed(n: number): number {
  return ((Math.sin(n) * 9301 + 49297) % 233280) / 233280
}

// ── Viviendas ────────────────────────────────────────────────
const NOMBRES_RESIDENTES = [
  "Ana Torres","Luis Pérez","María García","José López","Sandra Martínez",
  "Roberto Hernández","Patricia Morales","Diego Ramírez","Laura Castillo","Miguel Ruiz",
  "Carmen Vásquez","Andrés Fuentes","Silvia Mendoza","Fernando Reyes","Gloria Aguilar",
  "Oscar Medina","Beatriz Sánchez","Raúl Jiménez","Norma Chávez","Eduardo Espinoza",
  "Irma Ramos","Víctor León","Alicia Nájera","Pablo Cruz","Evelyn Cifuentes",
  "Héctor Monzón","Claudia Barrios","Sergio Ochoa","Lucía Revolorio","Ernesto Soto",
  "Ingrid Estrada","Marco Velásquez","Verónica Mazariegos","Álvaro Godínez","Rosa Ovalle",
  "Julio Samayoa","Consuelo Tun","Adrián Xicará","Elena Ajú","Gustavo Cojulún",
  "Marta Tzoc","Rigoberto Yax","Flor Coc","Nelson Caal","Blanca Ichich",
  "Wilber Choc","Dora Toj","Pedro Cú",
]

const CAPACIDADES = [1000,1000,1500,1500,2000,2000,2500]

export const VIVIENDAS: Vivienda[] = Array.from({ length: 48 }, (_, i) => {
  const num = String(i + 1).padStart(2, "0")
  return {
    id: `v-${num}`,
    numero: `V-${num}`,
    descripcion: `Bloque ${Math.floor(i / 12) + 1}, Nivel ${(Math.floor(i / 6) % 2) + 1}`,
    estado: "activa",
    residente: {
      id: `res-${num}`,
      nombre: NOMBRES_RESIDENTES[i],
      correo: `v${num}@residentes.gt`,
      telefono: `+502 ${5000 + i * 13}`,
      viviendaId: `v-${num}`,
    },
  }
})

// ── Tinacos ──────────────────────────────────────────────────
export const TINACOS: Tinaco[] = VIVIENDAS.map((v, i) => {
  const capacidad = CAPACIDADES[i % CAPACIDADES.length]
  const nivelPct = 0.08 + seed(i * 7) * 0.9
  return {
    id: `tinaco-${v.id}`,
    viviendaId: v.id,
    capacidadLitros: capacidad,
    nivelActualLitros: Math.round(nivelPct * capacidad),
    sensorId: `sensor-${v.numero}`,
    sensorConectado: i !== 11 && i !== 23,
    ultimaLectura: new Date(Date.now() - Math.round(seed(i) * 3600000 * 2)),
  }
})

// ── Tarifas ──────────────────────────────────────────────────
export const TARIFAS: Tarifa[] = [
  { id: "tar-1", precioPorLitro: 0.04, fechaVigencia: new Date("2025-01-01"), registradoPor: "Carlos Herrera" },
  { id: "tar-2", precioPorLitro: 0.05, fechaVigencia: new Date("2026-01-01"), registradoPor: "Carlos Herrera" },
]
export const TARIFA_VIGENTE = TARIFAS[TARIFAS.length - 1]

// ── Recibos ──────────────────────────────────────────────────
function generarRecibos(): Recibo[] {
  const recibos: Recibo[] = []
  const meses = ["2026-02","2026-03","2026-04"]
  VIVIENDAS.forEach((v, vi) => {
    const tinaco = TINACOS[vi]
    meses.forEach((mes, mi) => {
      const consumo = Math.round(tinaco.capacidadLitros * (0.4 + seed(vi * 3 + mi) * 0.4))
      const tarifa = mi < 2 ? 0.04 : 0.05
      recibos.push({
        id: `rec-${v.id}-${mes}`,
        viviendaId: v.id,
        periodoMes: mes,
        consumoLitros: consumo,
        tarifaAplicada: tarifa,
        montoQuetzales: Math.round(consumo * tarifa * 100) / 100,
        fechaGeneracion: new Date(`${mes}-01`),
        estado: mi < 1 ? "pagado" : mi === 1 ? "enviado" : "generado",
      })
    })
  })
  return recibos
}
export const RECIBOS: Recibo[] = generarRecibos()

// ── Alertas ──────────────────────────────────────────────────
export const ALERTAS: Alerta[] = [
  { id:"alr-1", type:"nivel_bajo", severity:"critical", message:"Nivel crítico en tinaco de V-04 (12%). Se requiere atención inmediata.", tinacoId:"tinaco-v-04", viviendaNumero:"V-04", timestamp:new Date(Date.now()-1000*60*8), acknowledged:false },
  { id:"alr-2", type:"nivel_bajo", severity:"critical", message:"Tinaco de V-17 por debajo del 20% de capacidad (18%).", tinacoId:"tinaco-v-17", viviendaNumero:"V-17", timestamp:new Date(Date.now()-1000*60*22), acknowledged:false },
  { id:"alr-3", type:"sensor_offline", severity:"warning", message:"Sensor de V-12 lleva más de 24h sin enviar lecturas.", tinacoId:"tinaco-v-12", viviendaNumero:"V-12", timestamp:new Date(Date.now()-1000*60*60*26), acknowledged:false },
  { id:"alr-4", type:"posible_fuga", severity:"warning", message:"Descenso anómalo detectado en V-33 (−18% en 5h sin consumo registrado).", tinacoId:"tinaco-v-33", viviendaNumero:"V-33", timestamp:new Date(Date.now()-1000*60*60*3), acknowledged:false },
  { id:"alr-5", type:"sensor_offline", severity:"warning", message:"Sensor de V-24 desconectado.", tinacoId:"tinaco-v-24", viviendaNumero:"V-24", timestamp:new Date(Date.now()-1000*60*60*30), acknowledged:true },
  { id:"alr-6", type:"nivel_bajo", severity:"info", message:"V-08 recuperó nivel (ahora 65%). Alerta resuelta.", tinacoId:"tinaco-v-08", viviendaNumero:"V-08", timestamp:new Date(Date.now()-1000*60*60*5), acknowledged:true },
]

export const ALERT_RULES: AlertaRule[] = [
  { id:"rule-1", name:"Nivel bajo en tinaco (< 20%)", type:"nivel_bajo", threshold:20, enabled:true, notifyEmail:true },
  { id:"rule-2", name:"Sensor sin lecturas > 24h", type:"sensor_offline", threshold:24, enabled:true, notifyEmail:true },
  { id:"rule-3", name:"Posible fuga (−15% en 6h)", type:"posible_fuga", threshold:15, enabled:true, notifyEmail:true },
]

// ── Consumption records ──────────────────────────────────────
function generarConsumos(): ConsumoRegistro[] {
  const records: ConsumoRegistro[] = []
  const now = new Date()
  TINACOS.forEach((t, ti) => {
    for (let d = 0; d < 90; d++) {
      const date = new Date(now)
      date.setDate(date.getDate() - d)
      const dateStr = date.toISOString().split("T")[0]
      const base = t.capacidadLitros * 0.12
      const variance = (seed(ti * 1000 + d) - 0.5) * base * 0.6
      records.push({ id:`cons-${t.id}-${dateStr}`, tinacoId:t.id, date:dateStr, litersConsumed:Math.max(20,Math.round(base+variance)) })
    }
  })
  return records
}
export const CONSUMPTION_RECORDS: ConsumoRegistro[] = generarConsumos()

// ── Helpers ──────────────────────────────────────────────────
export function getTinacoLevelPercent(t: Tinaco): number {
  return Math.round((t.nivelActualLitros / t.capacidadLitros) * 100)
}
export function getLevelColor(pct: number): string {
  if (pct <= 20) return "hsl(var(--destructive))"
  if (pct <= 40) return "hsl(var(--warning))"
  return "hsl(var(--chart-1))"
}
export function getLevelTextColor(pct: number): string {
  if (pct <= 20) return "text-destructive"
  if (pct <= 40) return "text-warning"
  return "text-primary"
}
export function formatLiters(liters: number): string {
  if (liters >= 1000) return `${(liters / 1000).toFixed(1)}k L`
  return `${liters} L`
}
export function getTimeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (seconds < 60) return "Hace unos segundos"
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `Hace ${minutes} min`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `Hace ${hours}h`
  const days = Math.floor(hours / 24)
  return `Hace ${days}d`
}

// ── Legacy Tank shape for existing stats/dashboard components ─
export interface Tank {
  id: string; name: string; address: string; capacity: number; currentLevel: number
  pumpActive: boolean; lastUpdated: Date; type: "main" | "house"
}
export const TANKS: Tank[] = [
  {
    id: "main", name: "Cisterna Principal", address: "Estación Central de Bombeo",
    capacity: 50000, currentLevel: 32500, pumpActive: true,
    lastUpdated: new Date(), type: "main",
  },
  ...TINACOS.slice(0,6).map((t,i) => ({
    id: t.id, name: VIVIENDAS[i].residente.nombre, address: VIVIENDAS[i].numero,
    capacity: t.capacidadLitros, currentLevel: t.nivelActualLitros,
    pumpActive: t.nivelActualLitros < t.capacidadLitros * 0.4,
    lastUpdated: t.ultimaLectura, type: "house" as const,
  })),
]

// Legacy Alert type
export type Alert = Alerta & { tankId: string }
export const ALERTS: Alert[] = ALERTAS.map(a => ({ ...a, tankId: a.tinacoId }))


// Legacy alias used by main-tank-card and house-tank-card
export function getTankLevelPercent(t: Tank): number {
  return Math.round((t.currentLevel / t.capacity) * 100)
}
