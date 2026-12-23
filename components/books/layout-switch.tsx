"use client"

import { cn } from "@/lib/utils"
import type { Layout } from "@/lib/books/shelf/engine"
import { useBooks } from "./books-state"
const OPTIONS: ReadonlyArray<{ value: Layout; label: string }> = [
  { value: "orbit", label: "Orbit" },
  { value: "grid", label: "Grid" },
]

/** Orbit/Grid segmented switch for the 3D stage. */
export function LayoutSwitch({ className }: { className?: string }) {
  const { layout, setLayout } = useBooks()
  return (
    <div role="group" aria-label="Shelf layout" className={cn("inline-flex rounded-full border border-border bg-card/80 p-1 backdrop-blur", className)}>
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={layout === option.value}
          onClick={() => setLayout(option.value)}
          className={cn(
            "rounded-full px-4 py-1.5 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            layout === option.value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
