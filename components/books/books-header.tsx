import Link from "next/link"
import Image from "next/image"
import { ArrowLeft } from "lucide-react"

/** Minimal header for /books: brand mark plus a way back to the portfolio. */
export function BooksHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4" aria-label="Books">
        <Link href="/books" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-md bg-primary/10">
            <Image src="/logos/hackastak-green.png" alt="" width={20} height={20} className="h-5 w-5 object-contain" priority />
          </span>
          <span className="font-mono text-sm text-foreground">
            ~/hackastak<span className="text-accent">/books</span>
          </span>
        </Link>
        <Link href="/" className="inline-flex items-center gap-1.5 rounded-sm text-sm text-muted-foreground transition-colors hover:text-primary">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Portfolio
        </Link>
      </nav>
    </header>
  )
}
