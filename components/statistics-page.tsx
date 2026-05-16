"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import {
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer,
  LineChart, Line, CartesianGrid, Area, AreaChart,
} from "recharts"
import { TINACOS, VIVIENDAS, CONSUMPTION_RECORDS, formatLiters } from "@/lib/mock-data"
import { Trophy, TrendingUp, Calendar, Droplets, BarChart3 } from "lucide-react"

type DateRange = "7d" | "30d" | "90d"

const CHART_COLORS = ["#0ea5e9", "#22c55e", "#f59e0b", "#ef4444", "#06b6d4", "#8b5cf6"]

// Only use the first 8 viviendas for per-house charts to keep it readable
const CHART_VIVIENDAS = VIVIENDAS.slice(0, 8)
const CHART_TINACOS = TINACOS.slice(0, 8)

// Build a monthly rollup for the 3-month bar chart (all 48 viviendas)
function buildMonthlyData() {
  const months = ["2026-02", "2026-03", "2026-04"]
  const labels: Record<string, string> = {
    "2026-02": "Feb 2026",
    "2026-03": "Mar 2026",
    "2026-04": "Abr 2026",
  }
  return months.map(m => {
    const total = CONSUMPTION_RECORDS
      .filter(r => r.date.startsWith(m))
      .reduce((s, r) => s + r.litersConsumed, 0)
    return { month: labels[m], total }
  })
}

export function StatisticsPage() {
  const [dateRange, setDateRange] = useState<DateRange>("30d")

  // Filter records by date range
  const filteredRecords = useMemo(() => {
    const now = new Date()
    const daysMap: Record<DateRange, number> = { "7d": 7, "30d": 30, "90d": 90 }
    const cutoff = new Date(now)
    cutoff.setDate(cutoff.getDate() - daysMap[dateRange])
    const cutoffStr = cutoff.toISOString().split("T")[0]
    return CONSUMPTION_RECORDS.filter(r => r.date >= cutoffStr)
  }, [dateRange])

  // Total consumption per vivienda (use tinacoId → vivienda mapping)
  const tinacoToVivienda = useMemo(() => {
    const map: Record<string, { numero: string; nombre: string }> = {}
    CHART_TINACOS.forEach((t, i) => {
      map[t.id] = {
        numero: CHART_VIVIENDAS[i]?.numero ?? t.id,
        nombre: CHART_VIVIENDAS[i]?.residente.nombre ?? t.id,
      }
    })
    return map
  }, [])

  const consumptionByHouse = useMemo(() => {
    const map = new Map<string, number>()
    for (const r of filteredRecords) {
      if (!tinacoToVivienda[r.tinacoId]) continue
      map.set(r.tinacoId, (map.get(r.tinacoId) || 0) + r.litersConsumed)
    }
    return CHART_TINACOS
      .map(t => ({
        name: tinacoToVivienda[t.id]?.numero ?? t.id,
        fullName: `${tinacoToVivienda[t.id]?.numero} — ${tinacoToVivienda[t.id]?.nombre}`,
        tinacoId: t.id,
        total: map.get(t.id) || 0,
      }))
      .filter(h => h.total > 0)
      .sort((a, b) => b.total - a.total)
  }, [filteredRecords, tinacoToVivienda])

  // Daily trend (aggregate all 48 viviendas)
  const dailyTrend = useMemo(() => {
    const map = new Map<string, number>()
    for (const r of filteredRecords) {
      map.set(r.date, (map.get(r.date) || 0) + r.litersConsumed)
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, total]) => ({
        date: new Date(date + "T12:00:00").toLocaleDateString("es-GT", { day: "2-digit", month: "short" }),
        total,
      }))
  }, [filteredRecords])

  // Monthly totals bar chart
  const monthlyData = useMemo(() => buildMonthlyData(), [])

  // Top 3 houses comparison (line chart)
  const topHouses = consumptionByHouse.slice(0, 3)
  const perHouseTrend = useMemo(() => {
    const dateMap = new Map<string, Record<string, number>>()
    for (const r of filteredRecords) {
      if (!topHouses.find(h => h.tinacoId === r.tinacoId)) continue
      if (!dateMap.has(r.date)) dateMap.set(r.date, {})
      const day = dateMap.get(r.date)!
      day[r.tinacoId] = r.litersConsumed
    }
    return Array.from(dateMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, values]) => ({
        date: new Date(date + "T12:00:00").toLocaleDateString("es-GT", { day: "2-digit", month: "short" }),
        ...values,
      }))
  }, [filteredRecords, topHouses])

  const totalConsumed = filteredRecords.reduce((s, r) => s + r.litersConsumed, 0)
  const avgDaily = dailyTrend.length > 0 ? Math.round(totalConsumed / dailyTrend.length) : 0

  const rangeLabels: Record<DateRange, string> = {
    "7d": "Últimos 7 días",
    "30d": "Últimos 30 días",
    "90d": "Últimos 90 días",
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Consumo de Agua</h2>
          <p className="text-sm text-muted-foreground">{rangeLabels[dateRange]} — 48 viviendas</p>
        </div>
        <Select value={dateRange} onValueChange={v => setDateRange(v as DateRange)}>
          <SelectTrigger className="w-48 bg-secondary border-border text-foreground">
            <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">Últimos 7 días</SelectItem>
            <SelectItem value="30d">Últimos 30 días</SelectItem>
            <SelectItem value="90d">Últimos 90 días</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <Droplets className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Consumo Total</p>
              <p className="text-xl font-bold font-mono text-foreground">{formatLiters(totalConsumed)}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-secondary flex items-center justify-center shrink-0">
              <TrendingUp className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Promedio Diario</p>
              <p className="text-xl font-bold font-mono text-foreground">{formatLiters(avgDaily)}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-warning/10 flex items-center justify-center shrink-0">
              <Trophy className="h-5 w-5 text-warning" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Mayor Consumo</p>
              <p className="text-xl font-bold font-mono text-foreground">
                {consumptionByHouse[0]?.name ?? "—"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly bar chart — always shows 3 months regardless of filter */}
      <Card className="bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base text-foreground flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-primary" />
            Consumo Mensual — Últimos 3 meses (48 viviendas)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer config={{ total: { label: "Litros", color: "#0ea5e9" } }} className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 14% 18%)" />
                <XAxis dataKey="month" tick={{ fill: "hsl(210 20% 85%)", fontSize: 13 }} />
                <YAxis tick={{ fill: "hsl(215 14% 55%)", fontSize: 11 }}
                  tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
                <ChartTooltip
                  content={<ChartTooltipContent />}
                  formatter={(v: number) => [`${v.toLocaleString()} L`, "Total"]}
                />
                <Bar dataKey="total" radius={[6, 6, 0, 0]} fill="#0ea5e9" />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Daily trend area chart */}
      <Card className="bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base text-foreground flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            Consumo Diario Total — {rangeLabels[dateRange]}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {dailyTrend.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-10">Sin datos para el rango seleccionado.</p>
          ) : (
            <ChartContainer config={{ total: { label: "Litros", color: "#0ea5e9" } }} className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyTrend} margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="totalGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 14% 18%)" />
                  <XAxis dataKey="date" tick={{ fill: "hsl(215 14% 55%)", fontSize: 11 }} interval="preserveStartEnd" />
                  <YAxis tick={{ fill: "hsl(215 14% 55%)", fontSize: 11 }} tickFormatter={v => `${(v/1000).toFixed(1)}k`} />
                  <ChartTooltip
                    content={<ChartTooltipContent />}
                    formatter={(v: number) => [`${v.toLocaleString()} L`, "Consumo Total"]}
                  />
                  <Area type="monotone" dataKey="total" stroke="#0ea5e9" fill="url(#totalGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      {/* Ranking bar chart */}
      <Card className="bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base text-foreground flex items-center gap-2">
            <Trophy className="h-4 w-4 text-warning" />
            Ranking de Consumo por Vivienda
          </CardTitle>
        </CardHeader>
        <CardContent>
          {consumptionByHouse.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-10">Sin datos para el rango seleccionado.</p>
          ) : (
            <>
              <ChartContainer
                config={Object.fromEntries(consumptionByHouse.map((h, i) => [h.name, { label: h.fullName, color: CHART_COLORS[i % CHART_COLORS.length] }]))}
                className="h-[280px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={consumptionByHouse} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
                    <XAxis type="number" tick={{ fill: "hsl(215 14% 55%)", fontSize: 11 }} tickFormatter={v => `${(v/1000).toFixed(1)}k`} />
                    <YAxis type="category" dataKey="name" width={50} tick={{ fill: "hsl(210 20% 85%)", fontSize: 12 }} />
                    <ChartTooltip
                      content={<ChartTooltipContent />}
                      formatter={(v: number) => [`${v.toLocaleString()} L`, "Consumo"]}
                    />
                    <Bar dataKey="total" radius={[0, 6, 6, 0]} fill="#0ea5e9" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
              <div className="mt-3 flex flex-col gap-1.5">
                {consumptionByHouse.map((house, i) => (
                  <div key={house.tinacoId} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-[10px] min-w-6 justify-center"
                        style={{ borderColor: CHART_COLORS[i % CHART_COLORS.length], color: CHART_COLORS[i % CHART_COLORS.length] }}>
                        {i + 1}
                      </Badge>
                      <span className="text-sm text-foreground">{house.fullName}</span>
                    </div>
                    <span className="text-sm font-mono text-muted-foreground">{formatLiters(house.total)}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Top 3 line comparison */}
      {topHouses.length >= 2 && (
        <Card className="bg-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-foreground flex items-center gap-2">
              <Droplets className="h-4 w-4 text-primary" />
              Comparativa Diaria — Top {topHouses.length} Viviendas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={Object.fromEntries(topHouses.map((h, i) => [h.tinacoId, { label: h.fullName, color: CHART_COLORS[i] }]))}
              className="h-[250px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={perHouseTrend} margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 14% 18%)" />
                  <XAxis dataKey="date" tick={{ fill: "hsl(215 14% 55%)", fontSize: 11 }} interval="preserveStartEnd" />
                  <YAxis tick={{ fill: "hsl(215 14% 55%)", fontSize: 11 }} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  {topHouses.map((house, i) => (
                    <Line key={house.tinacoId} type="monotone" dataKey={house.tinacoId}
                      stroke={CHART_COLORS[i]} strokeWidth={2} dot={false} name={house.fullName} />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
            <div className="flex items-center gap-4 mt-3 justify-center flex-wrap">
              {topHouses.map((house, i) => (
                <div key={house.tinacoId} className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: CHART_COLORS[i] }} />
                  <span className="text-xs text-muted-foreground">{house.fullName}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
