"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { BookingButton } from "./booking-button"

const navItems = [
  { label: "Who it's for", href: "#who" },
  { label: "How it works", href: "#how" },
  { label: "About", href: "#about" },
  { label: "FAQ", href: "#faq" },
]

/**
 * Header for /business. Deliberately drops the portfolio's terminal styling
 * (`~/hackastak`, `>` prompts): this audience is non-technical.
 */
export function BusinessHeader() {
  const [open, setOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [open])

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
      <nav className="mx-auto max-w-6xl px-6 py-4" aria-label="AI Coaching">
        <div className="flex items-center justify-between">
          <Link href="/business" className="flex items-center gap-2" aria-label="AI Coaching by Hackastak, top of page">
            <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-md bg-primary/10">
              <Image src="/logos/hackastak-green.png" alt="" width={20} height={20} className="h-5 w-5 object-contain" priority />
            </span>
            <span className="text-sm font-semibold text-foreground">
              AI Coaching <span className="font-normal text-muted-foreground">by Hackastak</span>
            </span>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} className="rounded-sm text-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {item.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:block">
            <BookingButton size="md" label="Book a free call" />
          </div>

          <Button
            ref={toggleRef}
            variant="ghost"
            size="icon"
            className="text-foreground md:hidden"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls={open ? "business-mobile-menu" : undefined}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {open && (
          <div id="business-mobile-menu" className="mt-4 border-t border-border pt-4 pb-4 md:hidden">
            <div className="flex flex-col gap-4">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-sm text-muted-foreground hover:text-primary"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
              <BookingButton size="md" label="Book a free call" className="self-start" />
            </div>
          </div>
        )}
      </nav>
    </header>
  )
}
