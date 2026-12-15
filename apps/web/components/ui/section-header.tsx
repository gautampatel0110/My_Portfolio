import type { ReactNode } from "react"
import { cn } from "@workspace/ui/lib/utils"

/**
 * `01 — Selected work` ─────────────────── `(04)`
 * Mono label, a hairline that fills the row, and an optional count.
 */
export function SectionHeader({
  index,
  label,
  count,
  className,
}: {
  index: string
  label: string
  count?: number
  className?: string
}) {
  return (
    <div className={cn("type-label flex items-center gap-4 text-muted", className)}>
      <p className="shrink-0">
        <span className="text-fg">{index}</span>
        <span aria-hidden> — </span>
        <span className="sr-only">: </span>
        {label}
      </p>
      <span aria-hidden className="h-px min-w-8 flex-1 bg-line" />
      {count !== undefined && (
        <p className="shrink-0 tabular-nums">
          <span className="sr-only">{count} items</span>
          <span aria-hidden>({String(count).padStart(2, "0")})</span>
        </p>
      )}
    </div>
  )
}

/** Section title — Geist 500; wrap at most one phrase in <Accent>. */
export function SectionTitle({
  children,
  as: Tag = "h2",
  className,
  id,
}: {
  children: ReactNode
  as?: "h1" | "h2"
  className?: string
  id?: string
}) {
  return (
    <Tag id={id} className={cn("type-title max-w-[18ch] text-fg", className)}>
      {children}
    </Tag>
  )
}

/** Instrument Serif italic accent inside a title. */
export function Accent({ children, className }: { children: ReactNode; className?: string }) {
  return <em className={cn("serif-accent", className)}>{children}</em>
}
