import Link from "next/link"
import { ArrowDown, MapPin } from "lucide-react"
import { BookingButton } from "./booking-button"
import { HEADLINE, SUBHEAD, TAGLINE } from "./content"

export function BusinessHero() {
  return (
    <section className="flex min-h-[calc(100svh-5rem)] items-center pt-20" aria-labelledby="business-hero-heading">
      <div className="mx-auto max-w-3xl px-6 py-12 text-center">
        <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4 text-accent" aria-hidden="true" />
          Arlington, TN · Memphis area · Online anywhere
        </p>
        <h1
          id="business-hero-heading"
          className="text-4xl font-bold tracking-tight text-balance text-foreground md:text-6xl"
        >
          {HEADLINE}
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">{SUBHEAD}</p>
        <p className="mt-4 text-base font-medium text-primary">{TAGLINE}</p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <BookingButton />
          <Link
            href="#how"
            className="inline-flex items-center gap-2 rounded-md border border-border px-7 py-3.5 font-medium text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            See how it works
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
