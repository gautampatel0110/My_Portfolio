import Link from "next/link"
import { cn } from "@workspace/ui/lib/utils"

/** Lowercase "gp" in Instrument Serif italic + a small amber dot. */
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
      className={cn("inline-flex items-baseline gap-[3px] text-fg", className)}
    >
      <span aria-hidden className="serif-accent text-[30px] leading-none">
        gp
      </span>
      <span aria-hidden className="block size-[5px] rounded-full bg-acc" />
    </Link>
  )
}
