import Link from "next/link"
import { cn } from "@workspace/ui/lib/utils"

/**
 * The GP monogram, drawn as one ligature: the G's crossbar runs straight on
 * into the P's bowl, and the two share the P's stem. The P's counter is lit
 * in --acc — a street lamp, the site's one warm light. It switches on (a short
 * sodium-lamp flicker) when the page loads and again on hover.
 * app/icon.svg and the favicon use the same paths.
 */
export function GpMark({ className, lit = true }: { className?: string; lit?: boolean }) {
  return (
    <svg viewBox="1.4 4.4 44.2 31.2" aria-hidden className={cn("block h-[26px] w-auto", className)}>
      <path
        className={lit ? "lamp-light" : undefined}
        d="M30 7H36.5A6.5 6.5 0 0 1 36.5 20H30Z"
        fill="var(--acc)"
      />
      <path
        d="M26.96 11.64A13 13 0 1 0 30 20H19M30 35.1V7H36.5A6.5 6.5 0 0 1 36.5 20H30"
        fill="none"
        stroke="currentColor"
        strokeWidth="4.2"
      />
    </svg>
  )
}

export function LogoMark({
  className,
  href = "/",
  onClick,
}: {
  className?: string
  href?: string
  onClick?: () => void
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label="Gautam Patel — home"
      data-cursor=""
      className={cn("lamp group/logo inline-flex items-center text-fg", className)}
    >
      <GpMark />
    </Link>
  )
}
