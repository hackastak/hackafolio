import type { Metadata } from "next"
import Link from "next/link"
import { BookBrowser } from "@/components/books/book-browser"
import { BooksProvider } from "@/components/books/books-state"
import { BooksHeader } from "@/components/books/books-header"
import { LayoutCta } from "@/components/books/layout-switch"
import { MiniBook } from "@/components/books/mini-book"
import { ShelfHero } from "@/components/books/shelf-hero"
import { HEADLINE, PAGE_NAME, SUBHEAD, books, topics } from "@/components/books/content"

const URL = "https://hackastak.com/books"
const [HEADLINE_FIRST, ...HEADLINE_REST] = HEADLINE.split(" ")
const DESCRIPTION = `${books.length} books Hunter Wiginton has read and recommends, for engineers, leaders, designers, product people, and anyone who wants a good story.`

export const metadata: Metadata = {
  title: `${PAGE_NAME} | Recommended reading`,
  description: DESCRIPTION,
  alternates: { canonical: "/books" },
  openGraph: {
    title: PAGE_NAME,
    description: DESCRIPTION,
    url: URL,
    siteName: "Hackastak",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_NAME,
    description: HEADLINE,
    creator: "@hackastak",
  },
}

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  "@id": `${URL}#books`,
  name: PAGE_NAME,
  description: DESCRIPTION,
  url: URL,
  numberOfItems: books.length,
  itemListElement: books.map((book, index) => ({
    "@type": "ListItem",
    position: index + 1,
    item: {
      "@type": "Book",
      name: book.title,
      author: book.author.split(", ").map((name) => ({ "@type": "Person", name })),
      description: book.blurb,
    },
  })),
}

export default function BooksPage() {
  return (
    <>
      <script
        type="application/ld+json"
        // Static object, but escape `<` anyway so the JSON can never close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <BooksProvider books={books}>
        <BooksHeader />
        <main className="min-h-screen bg-background">
          <ShelfHero books={books} counter={`${books.length} books · ${topics.length} topics`}>
            <p className="font-mono text-sm text-accent">&gt; ls ~/books --featured</p>
            <h1 aria-label={HEADLINE} className="mt-4 max-w-3xl text-[clamp(2rem,5.6vw,5.25rem)] leading-[1.02] font-semibold tracking-[-0.045em] text-balance text-foreground">
              {HEADLINE_FIRST} <MiniBook /> {HEADLINE_REST.join(" ")}
            </h1>
            <p className="mt-5 max-w-xl text-sm text-muted-foreground sm:text-base md:text-lg">{SUBHEAD}</p>
            <LayoutCta total={books.length} />
          </ShelfHero>
          <div id="all-books" className="mx-auto max-w-6xl scroll-mt-20 px-6 pt-16 pb-24">
            <BookBrowser topics={topics} />
          </div>
        </main>
      </BooksProvider>
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-muted-foreground md:flex-row">
          <p>
            &copy; {new Date().getFullYear()} Hunter Wiginton. Built under the Hackastak brand.
          </p>
          <Link href="/" className="text-primary underline-offset-4 hover:underline">
            Back to the portfolio
          </Link>
        </div>
      </footer>
    </>
  )
}
