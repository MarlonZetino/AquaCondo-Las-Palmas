"use client"

import { cn } from "@/lib/utils"
import { getTankLevelPercent, getLevelColor, type Tank } from "@/lib/mock-data"

interface TankVisualProps {
  tank: Tank
  size?: "sm" | "md" | "lg"
  showLabel?: boolean
}

export function TankVisual({ tank, size = "md", showLabel = true }: TankVisualProps) {
  const percent = getTankLevelPercent(tank)
  const color = getLevelColor(percent)

  const sizeClasses = {
    sm: "h-24 w-14",
    md: "h-36 w-20",
    lg: "h-52 w-28",
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={cn(
          "relative rounded-lg border-2 border-border overflow-hidden",
          sizeClasses[size]
        )}
        style={{ background: "hsl(var(--secondary))" }}
      >
        {/* Water level */}
        <div
          className="absolute bottom-0 left-0 right-0 transition-all duration-1000 ease-in-out"
          style={{
            height: `${percent}%`,
            background: color,
            opacity: 0.85,
          }}
        >
          {/* Wave effect */}
          <div
            className="absolute top-0 left-0 right-0 h-2"
            style={{
              background: `linear-gradient(180deg, transparent 0%, ${color} 100%)`,
              animation: "water-wave 3s ease-in-out infinite",
            }}
          />
        </div>

        {/* Percentage label inside tank */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className={cn(
              "font-mono font-bold drop-shadow-md text-foreground",
              size === "sm" ? "text-xs" : size === "md" ? "text-sm" : "text-lg"
            )}
          >
            {percent}%
          </span>
        </div>

        {/* Glass effect */}
        <div
          className="absolute inset-0 rounded-lg"
          style={{
            background: "linear-gradient(135deg, rgba(255,255,255,0.08) 0%, transparent 50%)",
          }}
        />
      </div>
      {showLabel && (
        <span className="text-xs text-muted-foreground text-center font-mono">
          {tank.currentLevel.toLocaleString()} / {tank.capacity.toLocaleString()} L
        </span>
      )}
    </div>
  )
}
