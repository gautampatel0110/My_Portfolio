import Link from "next/link"
import type { ComponentPropsWithoutRef, ReactNode } from "react"
import { cn } from "@workspace/ui/lib/utils"

type TextLinkProps = Omit<ComponentPropsWithoutRef<"a">, "href"> & {
  href: string
  children: ReactNode
  /** Show a trailing ↗ (external) or → (internal) that nudges on hover. */
  arrow?: "↗" | "→" | "↓"
}

/**
 * Inline link: a resting hairline underline; on hover a solid line wipes in
 * from the left (transform only).
 */
export function TextLink({ href, children, arrow, className, ...rest }: TextLinkProps) {
  const classes = cn(
    "group/link relative inline-flex items-baseline gap-1 text-fg",
    "after:pointer-events-none after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-line-2",
    "before:pointer-events-none before:absolute before:inset-x-0 before:-bottom-0.5 before:z-10 before:h-px before:origin-right before:scale-x-0 before:bg-current before:transition-transform before:duration-500 before:ease-out",
    "hover:before:origin-left hover:before:scale-x-100 focus-visible:before:origin-left focus-visible:before:scale-x-100",
    className
  )

  const content = (
    <>
      <span>{children}</span>
      {arrow && (
        <span
          aria-hidden
          className={cn(
            "inline-block text-[0.85em] transition-transform duration-300 ease-out",
            arrow === "↗" && "group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5",
            arrow === "→" && "group-hover/link:translate-x-1",
            arrow === "↓" && "group-hover/link:translate-y-0.5"
          )}
        >
          {arrow}
        </span>
      )}
    </>
  )

  const isInternal = href.startsWith("/") && !href.endsWith(".pdf")
  if (isInternal) {
    return (
      <Link href={href} className={classes} {...rest}>
        {content}
      </Link>
    )
  }

  const newTab = /^https?:\/\//.test(href) || href.endsWith(".pdf")
  return (
    <a
      href={href}
      className={classes}
      {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...rest}
    >
      {content}
    </a>
  )
}
