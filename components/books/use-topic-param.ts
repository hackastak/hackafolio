"use client"

import { useCallback, useSyncExternalStore } from "react"
import type { TopicId } from "./content"
import { isTopicId } from "@/lib/books/filter"

const PARAM = "topic"
const CHANGE_EVENT = "books:topic-change"

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange)
  window.addEventListener(CHANGE_EVENT, onChange)
  return () => {
    window.removeEventListener("popstate", onChange)
    window.removeEventListener(CHANGE_EVENT, onChange)
  }
}

function readTopic(): TopicId | null {
  const value = new URLSearchParams(window.location.search).get(PARAM)
  return isTopicId(value) ? value : null
}

/**
 * The selected topic, kept in `?topic=` so filtered views can be shared.
 * Reads the URL directly (not `useSearchParams`) so /books stays statically
 * rendered with the full book list in its HTML. The server snapshot is "no
 * topic", so hydration always matches and the URL is applied right after.
 */
export function useTopicParam(): [TopicId | null, (topic: TopicId | null) => void] {
  const topic = useSyncExternalStore(subscribe, readTopic, () => null)

  const setTopic = useCallback((next: TopicId | null) => {
    const url = new URL(window.location.href)
    if (next === null) url.searchParams.delete(PARAM)
    else url.searchParams.set(PARAM, next)
    window.history.replaceState(window.history.state, "", url)
    window.dispatchEvent(new Event(CHANGE_EVENT))
  }, [])

  return [topic, setTopic]
}
