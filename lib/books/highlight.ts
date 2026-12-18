import { normalize } from "./filter"

export type Segment = Readonly<{ text: string; match: boolean }>

/**
 * Split `text` into matched and unmatched runs for `query`, using the same
 * case- and accent-insensitive rules as search, while keeping the original
 * characters (so "renee" marks "Renée").
 */
export function highlight(text: string, query: string): ReadonlyArray<Segment> {
  const needle = normalize(query)
  if (needle === "") return [{ text, match: false }]

  // Each normalized character remembers which original character it came from.
  const origin: number[] = []
  let folded = ""
  Array.from(text).forEach((char, i) => {
    for (const c of normalize(char.normalize("NFD")) || (char.trim() === "" ? char : "")) {
      folded += c
      origin.push(i)
    }
  })
  const chars = Array.from(text)

  const segments: Segment[] = []
  let cursor = 0
  let from = folded.indexOf(needle)
  while (from !== -1) {
    const start = origin[from]
    const end = origin[from + needle.length - 1] + 1
    if (start > cursor) segments.push({ text: chars.slice(cursor, start).join(""), match: false })
    segments.push({ text: chars.slice(start, end).join(""), match: true })
    cursor = end
    from = folded.indexOf(needle, from + needle.length)
  }
  if (cursor < chars.length) segments.push({ text: chars.slice(cursor).join(""), match: false })
  return segments
}
