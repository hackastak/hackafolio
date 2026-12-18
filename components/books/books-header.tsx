import Link from "next/link"
import Image from "next/image"
import { ArrowLeft } from "lucide-react"
import { BookSearch } from "./book-search"

/** Minimal header for /books: brand mark, book search, and a way back to the portfolio. */
export function BooksHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3" aria-label="Books">
        <Link href="/books" aria-label="Books home" className="flex shrink-0 items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
          <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-md bg-primary/10">
            <Image src="/logos/hackastak-green.png" alt="" width={20} height={20} className="h-5 w-5 object-contain" priority />
          </span>
          <span className="hidden font-mono text-sm text-foreground sm:inline">
            ~/hackastak<span className="text-accent">/books</span>
          </span>
        </Link>
        <div className="flex flex-1 justify-center">
          <BookSearch />
        </div>
        <Link href="/" className="inline-flex shrink-0 items-center gap-1.5 rounded-sm text-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          <span className="sr-only sm:not-sr-only">Portfolio</span>
        </Link>
      </nav>
    </header>
  )
}
