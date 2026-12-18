import type { CSSProperties, FocusEventHandler, MouseEventHandler, PointerEventHandler, Ref } from "react"
import Image from "next/image"
import type { Book, Topic } from "./content"

type Book3DProps = {
  book: Book
  topic: Topic
  /** Position in the shelf; lets the stage map a pointer press back to its book. */
  index: number
  /** Load the cover eagerly (first few books only, so they don't compete with LCP). */
  eager?: boolean
  ref?: Ref<HTMLButtonElement>
  onClick?: MouseEventHandler<HTMLButtonElement>
  onPointerEnter?: PointerEventHandler<HTMLButtonElement>
  onPointerLeave?: PointerEventHandler<HTMLButtonElement>
  onFocus?: FocusEventHandler<HTMLButtonElement>
  onBlur?: FocusEventHandler<HTMLButtonElement>
}

/**
 * One CSS 3D hardcover: cover (with hinge crease and sheen), endpaper, first
 * page, back, spine, and page edges. Purely presentational: the shelf stage
 * writes its transform and `--open` every frame (opacity lives on its slot).
 */
export function Book3D({ book, topic, index, eager = false, ref, ...handlers }: Book3DProps) {
  return (
    <button
      ref={ref}
      type="button"
      className="shelf-book"
      data-index={index}
      aria-label={`${book.title} by ${book.author}`}
      style={{ "--topic": topic.color } as CSSProperties}
      {...handlers}
    >
      <span className="shelf-b3d" aria-hidden="true">
        <span className="shelf-face shelf-front">
          <span className="shelf-cover">
            {book.cover ? (
              <Image src={book.cover} alt="" fill sizes="(max-width: 759px) 140px, 230px" loading={eager ? "eager" : "lazy"} />
            ) : (
              <span className="shelf-drawn">
                <strong>{book.title}</strong>
                <small>{book.author}</small>
              </span>
            )}
            <span className="shelf-hinge" />
            <span className="shelf-sheen" />
          </span>
          <span className="shelf-inside" />
        </span>
        <span className="shelf-face shelf-page1">
          <span className="kicker">{topic.label}</span>
          <span className="title">{book.title}</span>
          <span>{book.blurb}</span>
          <span className="by">{book.author}</span>
        </span>
        <span className="shelf-face shelf-back" />
        <span className="shelf-face shelf-spine" />
        <span className="shelf-face shelf-fore" />
        <span className="shelf-face shelf-top" />
        <span className="shelf-face shelf-bottom" />
      </span>
    </button>
  )
}
