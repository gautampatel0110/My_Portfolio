import { cn } from "@workspace/ui/lib/utils"

/**
 * The cursor's two states, shared by the live cursor (Phase 2) and the
 * styleguide: an 8px dot, and a 64px ring carrying a mono label.
 */
export function CursorDot({ className }: { className?: string }) {
  return <span aria-hidden className={cn("block size-2 rounded-full bg-fg", className)} />
}

export function CursorRing({
  label,
  children,
  className,
}: {
  label?: string
  children?: React.ReactNode
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "type-label flex size-16 items-center justify-center rounded-full text-[10px]",
        label || children ? "bg-fg text-bg" : "border border-fg",
        className
      )}
    >
      {children ?? label}
    </span>
  )
}
