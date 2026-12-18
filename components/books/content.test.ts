import { existsSync } from "node:fs"
import { join } from "node:path"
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

  it("has a cover file on disk for every book that names one", () => {
    for (const b of books) {
      if (b.cover) expect(existsSync(join(process.cwd(), "public", b.cover)), b.cover).toBe(true)
    }
    expect(books.filter((b) => b.cover === null).length).toBeLessThanOrEqual(1)
  })

  it("features at most 12 books for the orbit", () => {
    expect(books.filter((b) => b.featured).length).toBeLessThanOrEqual(12)
  })
})
