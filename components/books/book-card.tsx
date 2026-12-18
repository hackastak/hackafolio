import type { Book, Topic } from "./content"

type BookCardProps = {
  book: Book
  topic: Topic
}

/** A book as a card with a colored spine on the left edge. */
export function BookCard({ book, topic }: BookCardProps) {
  return (
    <article
      id={`card-${book.slug}`}
      tabIndex={-1}
      className="relative scroll-mt-24 flex h-full flex-col overflow-hidden rounded-md rounded-l-sm border border-border bg-card py-5 pr-5 pl-7"
      aria-labelledby={`book-${book.slug}`}
    >
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-2" style={{ backgroundColor: topic.color }} />
      <span aria-hidden="true" className="absolute inset-y-0 left-2 w-px bg-background/40" />
      <h3 id={`book-${book.slug}`} className="text-base font-semibold leading-snug text-foreground">
        {book.title}
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">by {book.author}</p>
      <p className="mt-3 text-sm leading-relaxed text-foreground/90">{book.blurb}</p>
      {book.why && (
        <p className="mt-4 border-l-2 pl-3 text-sm italic text-foreground" style={{ borderColor: topic.color }}>
          <span className="sr-only">Hunter&apos;s take: </span>
          {book.why}
        </p>
      )}
    </article>
  )
}
