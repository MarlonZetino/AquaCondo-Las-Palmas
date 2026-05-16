"use client"

import { cn } from "@/lib/utils"
import { Power } from "lucide-react"

interface PumpIndicatorProps {
  active: boolean
  size?: "sm" | "md"
}

export function PumpIndicator({ active, size = "md" }: PumpIndicatorProps) {
  return (
    <div className="flex items-center gap-2">
      <div className="relative">
        <div
          className={cn(
            "rounded-full flex items-center justify-center transition-colors",
            size === "sm" ? "h-6 w-6" : "h-8 w-8",
            active
              ? "bg-success/20 text-success"
              : "bg-muted text-muted-foreground"
          )}
        >
          <Power className={cn(size === "sm" ? "h-3 w-3" : "h-4 w-4")} />
        </div>
        {active && (
          <span
            className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-success"
            style={{ animation: "pulse-glow 2s ease-in-out infinite" }}
          />
        )}
      </div>
      <span
        className={cn(
          "font-mono",
          size === "sm" ? "text-xs" : "text-sm",
          active ? "text-success" : "text-muted-foreground"
        )}
      >
        {active ? "Encendida" : "Apagada"}
      </span>
    </div>
  )
}
