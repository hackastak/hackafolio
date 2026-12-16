import { BookingButton } from "./booking-button"
import { offers, steps } from "./content"
import { SectionHeading } from "./section-heading"

export function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-24 py-24" aria-labelledby="how-heading">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading id="how-heading" eyebrow="How it works" title="Three simple steps" />
        <ol className="mb-24 grid gap-6 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="rounded-lg border border-border bg-card p-6">
              <span
                className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-primary/15 text-lg font-bold text-primary"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <h3 className="mb-2 text-lg font-semibold text-foreground">{step.title}</h3>
              <p className="text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>

        <SectionHeading
          id="ways-heading"
          eyebrow="Ways to work together"
          title="Pick the kind of help that fits"
          intro="Not sure which? That's what the free call is for."
        />
        <ul className="grid gap-6 md:grid-cols-3">
          {offers.map((offer) => (
            <li key={offer.title} className="flex flex-col rounded-lg border border-border bg-card p-6">
              <h3 className="text-xl font-semibold text-foreground">{offer.title}</h3>
              <p className="mt-1 text-sm font-medium text-accent">{offer.bestFor}</p>
              <p className="mt-4 flex-1 text-muted-foreground">{offer.body}</p>
              <BookingButton size="md" label="Start with a free call" srContext={`about ${offer.title}`} className="mt-6 self-start" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
