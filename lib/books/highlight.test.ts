import { describe, expect, it } from "vitest"
import { highlight } from "./highlight"

const marked = (segments: ReturnType<typeof highlight>) => segments.filter((s) => s.match).map((s) => s.text)

describe("highlight", () => {
  it("splits text around a case-insensitive match", () => {
    expect(highlight("Clean Code", "code")).toEqual([
      { text: "Clean ", match: false },
      { text: "Code", match: true },
    ])
  })

  it("matches accent-insensitively and keeps the original accents", () => {
    expect(marked(highlight("Renée Mauborgne", "renee"))).toEqual(["Renée"])
  })

  it("marks every occurrence", () => {
    expect(marked(highlight("Data and data", "data"))).toEqual(["Data", "data"])
  })

  it("returns the whole text unmarked for an empty or missing query", () => {
    expect(highlight("Atomic Habits", "  ")).toEqual([{ text: "Atomic Habits", match: false }])
    expect(highlight("Atomic Habits", "zzz")).toEqual([{ text: "Atomic Habits", match: false }])
  })
})
