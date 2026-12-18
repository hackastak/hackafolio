import { cn } from "@/lib/utils"
import type { Topic, TopicId } from "./content"

type TopicChipsProps = {
  topics: ReadonlyArray<Topic>
  counts: Record<TopicId, number>
  total: number
  selected: TopicId | null
  onSelect: (topic: TopicId | null) => void
  /** Accessible name for the group; set it when two chip groups share a page. */
  label?: string
  className?: string
}

const chipBase =
  "inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"

/** Terminal-flag style topic filter. Clicking the active chip clears it. */
export function TopicChips({ topics, counts, total, selected, onSelect, label = "Filter by topic", className }: TopicChipsProps) {
  return (
    <div role="group" aria-label={label} className={cn("flex flex-wrap gap-2", className)}>
      <button
        type="button"
        aria-pressed={selected === null}
        onClick={() => onSelect(null)}
        className={cn(
          chipBase,
          selected === null
            ? "border-foreground bg-foreground text-background"
            : "border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground",
        )}
      >
        --all <span className="opacity-70">{total}</span>
      </button>
      {topics.map((topic) => {
        const active = selected === topic.id
        return (
          <button
            key={topic.id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(active ? null : topic.id)}
            className={cn(
              chipBase,
              active ? "text-background" : "border-border text-muted-foreground hover:text-foreground",
            )}
            style={active ? { backgroundColor: topic.color, borderColor: topic.color } : undefined}
          >
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: active ? "var(--background)" : topic.color }}
            />
            {topic.label}
            <span className="opacity-70">{counts[topic.id]}</span>
          </button>
        )
      })}
    </div>
  )
}
