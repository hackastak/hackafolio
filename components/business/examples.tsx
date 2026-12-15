import { exampleGroups } from "./content"
import { SectionHeading } from "./section-heading"

export function Examples() {
  return (
    <section id="examples" className="scroll-mt-24 border-y border-border bg-card/30 py-24" aria-labelledby="examples-heading">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading
          id="examples-heading"
          eyebrow="What we can do together"
          title="Small changes that give you hours back"
          intro="A few real examples. Yours will look different, and that's the point of the free call."
        />
        <div className="space-y-14">
          {exampleGroups.map((group) => (
            <div key={group.audience} id={`examples-${group.audience}`} className="scroll-mt-24">
              <h3 className="mb-6 text-xl font-semibold text-foreground">{group.heading}</h3>
              <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {group.examples.map((example) => (
                  <li key={example.title} className="rounded-lg border border-border bg-card p-6">
                    <h4 className="mb-4 font-semibold text-foreground">{example.title}</h4>
                    <dl className="space-y-3">
                      <div>
                        <dt className="text-xs font-semibold uppercase tracking-wider text-destructive">Before</dt>
                        <dd className="mt-1 text-muted-foreground">{example.before}</dd>
                      </div>
                      <div>
                        <dt className="text-xs font-semibold uppercase tracking-wider text-accent">After</dt>
                        <dd className="mt-1 text-foreground">{example.after}</dd>
                      </div>
                    </dl>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
