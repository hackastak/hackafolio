import Link from "next/link"
import { ArrowRight, Briefcase, Home, Laptop, ShieldCheck, type LucideIcon } from "lucide-react"
import { audiences, type AudienceId } from "./content"
import { SectionHeading } from "./section-heading"

const icons: Record<AudienceId, LucideIcon> = {
  business: Briefcase,
  home: Home,
  work: Laptop,
  builders: ShieldCheck,
}

export function Audiences() {
  return (
    <section id="who" className="scroll-mt-24 py-24" aria-labelledby="who-heading">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading
          id="who-heading"
          eyebrow="Who it's for"
          title="AI help for real life, not just tech people"
          intro="If you have more to do than hours to do it, this is for you."
        />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {audiences.map(({ id, title, blurb }) => {
            const Icon = icons[id]
            return (
              <li key={id}>
                <Link
                  href={`#examples-${id}`}
                  className="group flex h-full flex-col rounded-lg border border-border bg-card p-6 transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <Icon className="mb-4 h-6 w-6 text-primary" aria-hidden="true" />
                  <h3 className="mb-2 text-lg font-semibold text-foreground">{title}</h3>
                  <p className="flex-1 text-muted-foreground">{blurb}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                    See examples
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
