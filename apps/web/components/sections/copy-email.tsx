"use client"

import { useEffect, useRef, useState } from "react"
import { cn } from "@workspace/ui/lib/utils"

import { site } from "@/content/site"
import { useCalgaryTime } from "@/hooks/use-calgary-time"
import { prefersReducedMotion } from "@/lib/entrance"
import { scramble, TEXT_GLYPHS } from "@/lib/scramble"

const COPIED = "Copied to clipboard"
const HOLD_MS = 1800
const SCRAMBLE_MS = 650

/**
 * The email, set large. Clicking copies it: the text scrambles to "Copied to
 * clipboard" and back, and a polite live region says so. Without clipboard
 * access it opens the mail app instead.
 */
export function CopyEmail({ className }: { className?: string }) {
  const textRef = useRef<HTMLSpanElement>(null)
  const cancel = useRef<(() => void) | null>(null)
  const timer = useRef(0)
  const [copied, setCopied] = useState(false)

  useEffect(
    () => () => {
      cancel.current?.()
      window.clearTimeout(timer.current)
    },
    []
  )

  const showText = (to: string) => {
    const node = textRef.current?.firstChild
    if (!(node instanceof Text)) return
    cancel.current?.()
    cancel.current = null
    const from = node.nodeValue ?? ""
    if (from === to) return
    if (prefersReducedMotion()) {
      node.nodeValue = to
      return
    }
    cancel.current = scramble(node, to, { from, duration: SCRAMBLE_MS, glyphs: TEXT_GLYPHS })
  }

  const openMail = () => {
    window.location.href = `mailto:${site.email}`
  }

  const copy = () => {
    if (!navigator.clipboard) {
      openMail()
      return
    }
    navigator.clipboard.writeText(site.email).then(() => {
      window.clearTimeout(timer.current)
      showText(COPIED)
      setCopied(true)
      timer.current = window.setTimeout(() => {
        showText(site.email)
        setCopied(false)
      }, HOLD_MS)
    }, openMail)
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        data-cursor="Copy"
        className={cn(
          "group/email relative max-w-full text-left text-[clamp(22px,6.4vw,80px)] leading-[1.05] font-medium tracking-[-0.04em] [overflow-wrap:anywhere] text-fg",
          "after:pointer-events-none after:absolute after:inset-x-0 after:-bottom-1 after:h-px after:bg-line-2",
          "before:pointer-events-none before:absolute before:inset-x-0 before:-bottom-1 before:z-10 before:h-px before:origin-right before:scale-x-0 before:bg-acc before:transition-transform before:duration-700 before:ease-out hover:before:origin-left hover:before:scale-x-100 focus-visible:before:origin-left focus-visible:before:scale-x-100",
          className
        )}
      >
        <span className="sr-only">Copy email address: {site.email}</span>
        <span ref={textRef} aria-hidden>
          {site.email}
        </span>
      </button>
      <p aria-live="polite" className="sr-only">
        {copied ? "Email address copied to clipboard" : ""}
      </p>
    </>
  )
}

/** "It’s 16:14 in Calgary right now." — live, America/Edmonton. */
export function LocalTimeLine({ className }: { className?: string }) {
  const time = useCalgaryTime()
  return (
    <p className={cn("text-[17px] text-fg-2", className)}>
      It’s{" "}
      {/* Geist Mono is fixed-width, so "--:--" and "16:14" take the same space. */}
      <span className="font-mono text-fg tabular-nums">{time ?? "--:--"}</span> in{" "}
      {site.location.city} right now.
    </p>
  )
}
