"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TankVisual } from "@/components/tank-visual"
import { PumpIndicator } from "@/components/pump-indicator"
import { Badge } from "@/components/ui/badge"
import { getTankLevelPercent, getLevelTextColor, formatLiters, type Tank } from "@/lib/mock-data"
import { Activity, Droplets, Timer } from "lucide-react"

interface MainTankCardProps {
  tank: Tank
}

export function MainTankCard({ tank }: MainTankCardProps) {
  const percent = getTankLevelPercent(tank)
  const levelColorClass = getLevelTextColor(percent)

  return (
    <Card className="border-primary/20 bg-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Droplets className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg text-foreground">{tank.name}</CardTitle>
              <p className="text-xs text-muted-foreground">{tank.address}</p>
            </div>
          </div>
          <Badge variant="outline" className="border-primary/30 text-primary bg-primary/5">
            Fuente Principal
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-8">
          <TankVisual tank={tank} size="lg" />
          <div className="flex-1 flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Activity className="h-3 w-3" />
                  Nivel Actual
                </span>
                <span className={`text-2xl font-bold font-mono ${levelColorClass}`}>
                  {percent}%
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Droplets className="h-3 w-3" />
                  Volumen
                </span>
                <span className="text-2xl font-bold font-mono text-foreground">
                  {formatLiters(tank.currentLevel)}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">Capacidad Total</span>
                <span className="text-sm font-mono text-foreground">
                  {formatLiters(tank.capacity)}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Timer className="h-3 w-3" />
                  Estado Bomba
                </span>
                <PumpIndicator active={tank.pumpActive} />
              </div>
            </div>
            {/* Level bar */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
              <div className="h-3 rounded-full bg-secondary overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-1000"
                  style={{
                    width: `${percent}%`,
                    background: `hsl(var(--chart-1))`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
