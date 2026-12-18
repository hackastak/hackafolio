import { describe, expect, it } from "vitest"
import type { Book } from "@/components/books/content"
import { countByTopic, filterBooks, isTopicId, normalize } from "./filter"

const book = (overrides: Partial<Book>): Book => ({
  slug: "x",
  title: "Untitled",
  author: "Anon",
  topic: "engineering",
  blurb: "A book.",
  cover: null,
  ...overrides,
})

const books: ReadonlyArray<Book> = [
  book({ slug: "clean-code", title: "Clean Code", author: "Robert C. Martin", topic: "engineering" }),
  book({ slug: "blue-ocean", title: "Blue Ocean Strategy", author: "W. Chan Kim, Renée Mauborgne", topic: "product" }),
  book({ slug: "multipliers", title: "Multipliers", author: "Liz Wiseman", topic: "leadership" }),
  book({ slug: "witcher", title: "The Witcher", author: "Andrzej Sapkowski", topic: "everyday" }),
]

describe("normalize", () => {
  it("lowercases, strips accents, and trims", () => {
    expect(normalize("  Renée MAUBORGNE ")).toBe("renee mauborgne")
  })
})

describe("filterBooks", () => {
  it("returns every book for an empty query and no topic", () => {
    expect(filterBooks(books, { query: "", topic: null })).toEqual(books)
  })

  it("matches title case-insensitively", () => {
    expect(filterBooks(books, { query: "clean", topic: null }).map((b) => b.slug)).toEqual(["clean-code"])
  })

  it("matches author without accents", () => {
    expect(filterBooks(books, { query: "renee", topic: null }).map((b) => b.slug)).toEqual(["blue-ocean"])
  })

  it("matches the topic label", () => {
    expect(filterBooks(books, { query: "leader", topic: null }).map((b) => b.slug)).toEqual(["multipliers"])
  })

  it("filters by topic", () => {
    expect(filterBooks(books, { query: "", topic: "everyday" }).map((b) => b.slug)).toEqual(["witcher"])
  })

  it("combines query and topic", () => {
    expect(filterBooks(books, { query: "clean", topic: "product" })).toEqual([])
  })

  it("ignores whitespace-only queries", () => {
    expect(filterBooks(books, { query: "   ", topic: null })).toHaveLength(books.length)
  })

  it("does not mutate the input", () => {
    const copy = [...books]
    filterBooks(books, { query: "clean", topic: "engineering" })
    expect(books).toEqual(copy)
  })
})

describe("countByTopic", () => {
  it("counts books per topic, including empty topics as zero", () => {
    const counts = countByTopic(books)
    expect(counts.engineering).toBe(1)
    expect(counts.product).toBe(1)
    expect(counts.design).toBe(0)
  })
})

describe("isTopicId", () => {
  it("accepts known topics and rejects anything else", () => {
    expect(isTopicId("design")).toBe(true)
    expect(isTopicId("Design")).toBe(false)
    expect(isTopicId("<script>")).toBe(false)
    expect(isTopicId(null)).toBe(false)
  })
})
