import Link from "next/link"
import { Mail } from "lucide-react"
import { BookingButton } from "./booking-button"
import { BUSINESS_EMAIL, TAGLINE } from "./content"

/** Final call to action plus a light footer for /business. */
export function BusinessFooter() {
  return (
    <footer className="border-t border-border bg-card/50">
      <div className="mx-auto max-w-6xl px-6 py-20 text-center">
        <h2 className="text-3xl font-bold tracking-tight text-balance text-foreground md:text-4xl">
          Ready to get some hours back?
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-lg text-muted-foreground">
          Book a free 30-minute call. Tell me what eats up your time, and I&apos;ll tell you honestly whether AI can
          help.
        </p>
        <div className="mt-8 flex flex-col items-center gap-4">
          <BookingButton />
          <a
            href={`mailto:${BUSINESS_EMAIL}`}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            Or email me
          </a>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-muted-foreground md:flex-row">
          <p>{TAGLINE}</p>
          <p>
            {/* Switch to "Hackastak LLC" once the LLC is filed. */}
            © {new Date().getFullYear()} Hackastak ·{" "}
            <Link href="/" className="underline-offset-4 hover:text-primary hover:underline">
              Hunter&apos;s portfolio
            </Link>
          </p>
        </div>
      </div>
    </footer>
  )
}
