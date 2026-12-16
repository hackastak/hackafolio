import { Lock } from "lucide-react"
import { SectionHeading } from "./section-heading"

export function About() {
  return (
    <section id="about" className="scroll-mt-24 border-y border-border bg-card/30 py-24" aria-labelledby="about-heading">
      <div className="mx-auto max-w-3xl px-6">
        <SectionHeading id="about-heading" eyebrow="About me" title="Hi, I'm Hunter" />
        <div className="space-y-5 text-lg leading-relaxed text-muted-foreground">
          <p>
            I didn&apos;t start out in tech. I worked a regular full-time job, taught myself to code at night, and
            worked my way up. Today I lead a team of engineers building AI tools at one of the largest software
            companies in the world.
          </p>
          <p>
            I use AI every day, at work and at home. I&apos;ve seen where it saves real time and where it just makes
            a mess. My job is to show you the first part and keep you clear of the second, in words that make sense.
          </p>
          <p>
            I live in Arlington, TN, so if you&apos;re in the Memphis area we can meet in person. Everyone else, we
            can talk online.
          </p>
        </div>

        <div className="mt-12 flex gap-4 rounded-lg border border-accent/40 bg-card p-6">
          <Lock className="mt-1 h-6 w-6 shrink-0 text-accent" aria-hidden="true" />
          <div>
            <h3 className="font-semibold text-foreground">Your accounts. Your data. Straight answers.</h3>
            <p className="mt-2 text-muted-foreground">
              Everything I set up lives in accounts you own. I never share your information or paste private data
              into AI tools. And if something isn&apos;t worth doing, I&apos;ll tell you.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
