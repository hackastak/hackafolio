import type { Metadata } from "next"
import Link from "next/link"
import { BookBrowser } from "@/components/books/book-browser"
import { BooksHeader } from "@/components/books/books-header"
import { HEADLINE, PAGE_NAME, SUBHEAD, books, topics } from "@/components/books/content"

const URL = "https://hackastak.com/books"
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
      <BooksHeader />
      <main className="min-h-screen bg-background">
        <div className="mx-auto max-w-6xl px-6 pt-32 pb-24">
          <p className="font-mono text-sm text-accent">&gt; ls ~/books</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight text-balance text-foreground md:text-6xl">
            {HEADLINE}
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted-foreground">{SUBHEAD}</p>
          <div className="mt-12">
            <BookBrowser books={books} topics={topics} />
          </div>
        </div>
      </main>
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
