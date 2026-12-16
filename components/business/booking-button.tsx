import Link from "next/link"
import { CalendarDays } from "lucide-react"
import { BOOKING_URL } from "./content"
import { cn } from "@/lib/utils"

type BookingButtonProps = {
  label?: string
  /** Extra screen-reader context when several buttons share a label. */
  srContext?: string
  size?: "md" | "lg"
  className?: string
}

/** The page's one primary action: book the free 30-minute call. */
export function BookingButton({
  label = "Book a free 30-min call",
  srContext,
  size = "lg",
  className,
}: BookingButtonProps) {
  return (
    <Link
      href={BOOKING_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md bg-primary font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        size === "lg" ? "px-7 py-3.5 text-base" : "px-4 py-2 text-sm",
        className,
      )}
    >
      <CalendarDays className="h-4 w-4" aria-hidden="true" />
      {label}
      {srContext && <span className="sr-only"> {srContext}</span>}
      <span className="sr-only"> (opens in a new tab)</span>
    </Link>
  )
}
