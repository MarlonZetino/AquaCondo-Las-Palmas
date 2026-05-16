"use client"

import { Card, CardContent } from "@/components/ui/card"
import { TankVisual } from "@/components/tank-visual"
import { PumpIndicator } from "@/components/pump-indicator"
import { getTankLevelPercent, getLevelTextColor, formatLiters, type Tank } from "@/lib/mock-data"
import { Home, MapPin } from "lucide-react"

interface HouseTankCardProps {
  tank: Tank
}

export function HouseTankCard({ tank }: HouseTankCardProps) {
  const percent = getTankLevelPercent(tank)
  const levelColorClass = getLevelTextColor(percent)

  return (
    <Card className="bg-card hover:border-primary/30 transition-colors group">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <div className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
              <Home className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-foreground truncate">{tank.name}</h3>
              <p className="text-xs text-muted-foreground flex items-center gap-1 truncate">
                <MapPin className="h-3 w-3 shrink-0" />
                {tank.address}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <TankVisual tank={tank} size="sm" showLabel={false} />
          <div className="flex-1 flex flex-col gap-2">
            <div className="flex items-baseline gap-1">
              <span className={`text-xl font-bold font-mono ${levelColorClass}`}>{percent}%</span>
              <span className="text-xs text-muted-foreground">nivel</span>
            </div>
            <div className="h-2 rounded-full bg-secondary overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{
                  width: `${percent}%`,
                  background:
                    percent <= 20
                      ? "hsl(var(--destructive))"
                      : percent <= 40
                      ? "hsl(var(--warning))"
                      : "hsl(var(--chart-1))",
                }}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground font-mono">
                {formatLiters(tank.currentLevel)} / {formatLiters(tank.capacity)}
              </span>
            </div>
            <PumpIndicator active={tank.pumpActive} size="sm" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
