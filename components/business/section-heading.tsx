type SectionHeadingProps = {
  id: string
  eyebrow: string
  title: string
  intro?: string
}

/** Shared heading block so every /business section reads the same way. */
export function SectionHeading({ id, eyebrow, title, intro }: SectionHeadingProps) {
  return (
    <div className="mx-auto mb-12 max-w-2xl text-center">
      <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-accent">{eyebrow}</p>
      <h2 id={id} className="text-3xl font-bold tracking-tight text-balance text-foreground md:text-4xl">
        {title}
      </h2>
      {intro && <p className="mt-4 text-lg text-muted-foreground">{intro}</p>}
    </div>
  )
}
