import Link from "next/link"
import type { ComponentPropsWithoutRef, ReactNode } from "react"
import { cn } from "@workspace/ui/lib/utils"

type Variant = "solid" | "ghost"
type Size = "md" | "sm"

type PillOwnProps = {
  variant?: Variant
  size?: Size
  /** Trailing glyph, e.g. "→" or "↗". It nudges on hover. */
  arrow?: "→" | "↗" | "↓"
  children: ReactNode
  className?: string
}

type PillLinkProps = PillOwnProps &
  Omit<ComponentPropsWithoutRef<"a">, keyof PillOwnProps | "href"> & { href: string }
type PillButtonProps = PillOwnProps &
  Omit<ComponentPropsWithoutRef<"button">, keyof PillOwnProps> & { href?: undefined }

const sizes: Record<Size, string> = {
  md: "h-12 px-6 text-[15px] font-medium tracking-[-0.01em]",
  sm: "type-label h-9 px-4",
}

/**
 * Pill button/link. Hover effects use only clip-path, opacity and transform:
 * solid → an --acc-ink fill wipes up; ghost → a --fg ring fades in.
 */
export function Pill(props: PillLinkProps | PillButtonProps) {
  const { variant = "solid", size = "md", arrow, children, className, ...rest } = props

  const classes = cn(
    "group/pill relative isolate inline-flex items-center justify-center gap-2 rounded-full whitespace-nowrap select-none",
    sizes[size],
    variant === "solid" ? "overflow-hidden bg-btn-bg text-btn-fg" : "border border-line-2 text-fg",
    className
  )

  const inner = (
    <>
      {variant === "solid" ? (
        <span
          aria-hidden
          className="absolute inset-0 -z-10 bg-acc-ink [clip-path:inset(100%_0_0_0)] transition-[clip-path] duration-500 ease-out group-hover/pill:[clip-path:inset(0_0_0_0)] group-focus-visible/pill:[clip-path:inset(0_0_0_0)]"
        />
      ) : (
        <span
          aria-hidden
          className="absolute -inset-px -z-10 rounded-full border border-fg opacity-0 transition-opacity duration-300 ease-out group-hover/pill:opacity-100"
        />
      )}
      <span>{children}</span>
      {arrow && (
        <span
          aria-hidden
          className={cn(
            "inline-block transition-transform duration-300 ease-out",
            arrow === "→" && "group-hover/pill:translate-x-1",
            arrow === "↗" && "group-hover/pill:translate-x-0.5 group-hover/pill:-translate-y-0.5",
            arrow === "↓" && "group-hover/pill:translate-y-0.5"
          )}
        >
          {arrow}
        </span>
      )}
    </>
  )

  if (rest.href !== undefined) {
    const { href, ...anchorProps } = rest as Omit<PillLinkProps, keyof PillOwnProps>
    const isInternal = href.startsWith("/") && !href.endsWith(".pdf")
    if (isInternal) {
      return (
        <Link href={href} className={classes} {...anchorProps}>
          {inner}
        </Link>
      )
    }
    const newTab = /^https?:\/\//.test(href) || href.endsWith(".pdf")
    return (
      <a
        href={href}
        className={classes}
        {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...anchorProps}
      >
        {inner}
      </a>
    )
  }

  const buttonProps = rest as Omit<PillButtonProps, keyof PillOwnProps>
  return (
    <button type="button" className={classes} {...buttonProps}>
      {inner}
    </button>
  )
}
