import Link from "next/link"
import { cn } from "@workspace/ui/lib/utils"

/** The two strokes of the ligature, in drawing order. */
const G_STROKE = "M26.96 11.64A13 13 0 1 0 30 20H19"
const P_STROKE = "M30 35.1V7H36.5A6.5 6.5 0 0 1 36.5 20H30"

/**
 * The GP monogram, drawn as one ligature: the G's crossbar runs straight on
 * into the P's bowl, and the two share the P's stem. The P's counter is lit
 * in --acc — a street lamp, the site's one warm light.
 *
 * Motion (globals.css, "the lamplighter's round"): on load the line draws
 * itself, G then P, and the lamp flickers on as it closes; on hover or focus
 * an amber spark runs the line and the lamp flickers when it arrives.
 * `spark` adds the hover layer (the nav mark only). app/icon.svg and the
 * favicon use the same paths.
 */
export function GpMark({
  className,
  lit = true,
  spark = false,
}: {
  className?: string
  lit?: boolean
  spark?: boolean
}) {
  return (
    <svg viewBox="1.4 4.4 44.2 31.2" aria-hidden className={cn("block h-[26px] w-auto", className)}>
      <path
        className={lit ? "lamp-light" : undefined}
        d="M30 7H36.5A6.5 6.5 0 0 1 36.5 20H30Z"
        fill="var(--acc)"
      />
      <g fill="none" stroke="currentColor" strokeWidth="4.2">
        <path className="gp-stroke gp-g" d={G_STROKE} pathLength={1} />
        <path className="gp-stroke gp-p" d={P_STROKE} pathLength={1} />
      </g>
      {spark ? (
        <g fill="none" stroke="var(--acc)" strokeWidth="4.2">
          <path className="gp-spark gp-g" d={G_STROKE} pathLength={1} />
          <path className="gp-spark gp-p" d={P_STROKE} pathLength={1} />
        </g>
      ) : null}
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
      <GpMark spark />
    </Link>
  )
}
