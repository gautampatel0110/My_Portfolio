import { cn } from "@workspace/ui/lib/utils"

import { CountUp } from "@/components/effects/count-up"
import { metrics } from "@/content/site"

/**
 * The three proof metrics: columns split by hairlines (stacked rows on mobile).
 * Numbers count up as the row enters; screen readers get the final value.
 */
export function Metrics({ className }: { className?: string }) {
  return (
    <ul
      data-entrance
      aria-label="Key results"
      className={cn("enter-rise grid border-t border-line [--delay:1.1s] md:grid-cols-3", className)}
    >
      {metrics.map((metric) => (
        <li
          key={metric.label}
          className="py-5 not-first:border-t md:px-6 md:pt-6 md:pb-0 md:not-first:border-t-0 md:not-first:border-l md:first:pl-0 md:last:pr-0 lg:px-8"
        >
          <p className="type-metric text-fg">
            <span className="sr-only">
              {metric.value.toFixed(metric.decimals)}
              {metric.unit}
            </span>
            <CountUp value={metric.value} decimals={metric.decimals} />
            {metric.unit && (
              <span aria-hidden className="text-acc">
                {metric.unit}
              </span>
            )}
          </p>
          <p className="mt-3 max-w-[36ch] text-[15px] leading-[1.45] text-fg-2">{metric.label}</p>
        </li>
      ))}
    </ul>
  )
}
