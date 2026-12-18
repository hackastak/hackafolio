"use client"

import { useCallback, useEffect, useRef, useState } from "react"

export type ToastMessage = Readonly<{ id: number; text: string }>

const SHOW_FOR_MS = 1800

/** One short-lived message at a time; a new one replaces the old and restarts the timer. */
export function useToastMessage(): [ToastMessage | null, (text: string) => void] {
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const show = useCallback((text: string) => {
    clearTimeout(timer.current)
    setToast((prev) => ({ id: (prev?.id ?? 0) + 1, text }))
    timer.current = setTimeout(() => setToast(null), SHOW_FOR_MS)
  }, [])

  useEffect(() => () => clearTimeout(timer.current), [])
  return [toast, show]
}
