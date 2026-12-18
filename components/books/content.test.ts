import { describe, expect, it } from "vitest"
import { books, slugify, topics } from "./content"

describe("slugify", () => {
  it("makes a URL-safe slug", () => {
    expect(slugify("The Hitchhiker's Guide to the Galaxy")).toBe("the-hitchhikers-guide-to-the-galaxy")
    expect(slugify("Blood, Sweat, and Pixels")).toBe("blood-sweat-and-pixels")
    expect(slugify("PoC || GTFO")).toBe("poc-gtfo")
  })
})

describe("book data", () => {
  it("loads all 64 read books from the vault list", () => {
    expect(books).toHaveLength(64)
  })

  it("has unique slugs", () => {
    const slugs = books.map((b) => b.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it("puts every book in a known topic", () => {
    const ids = new Set(topics.map((t) => t.id))
    for (const b of books) expect(ids.has(b.topic)).toBe(true)
  })

  it("has at least one book in every topic", () => {
    for (const t of topics) expect(books.some((b) => b.topic === t.id)).toBe(true)
  })

  it("gives every book a title, author, and one-line blurb", () => {
    for (const b of books) {
      expect(b.title.trim()).not.toBe("")
      expect(b.author.trim()).not.toBe("")
      expect(b.blurb.trim()).not.toBe("")
      expect(b.blurb.length).toBeLessThanOrEqual(160)
    }
  })

  it("keeps copy free of em dashes (brand voice)", () => {
    for (const b of books) expect(`${b.blurb}${b.why ?? ""}`).not.toContain("—")
  })

  it("features at most 12 books for the orbit", () => {
    expect(books.filter((b) => b.featured).length).toBeLessThanOrEqual(12)
  })
})
