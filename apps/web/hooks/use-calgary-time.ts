import { useSyncExternalStore } from "react"

import { site } from "@/content/site"

const formatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: site.location.timeZone,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
})

let cache = { minute: -1, value: "" }

function getSnapshot(): string {
  const minute = Math.floor(Date.now() / 60_000)
  if (minute !== cache.minute) cache = { minute, value: formatter.format(new Date()) }
  return cache.value
}

/** Ticks once per minute, aligned to the minute boundary. */
function subscribe(onChange: () => void) {
  let timer: ReturnType<typeof setTimeout>
  const schedule = () => {
    timer = setTimeout(
      () => {
        onChange()
        schedule()
      },
      60_000 - (Date.now() % 60_000) + 50
    )
  }
  schedule()
  return () => clearTimeout(timer)
}

/** Current time in Calgary as "HH:MM" (24h), or null before hydration. */
export function useCalgaryTime(): string | null {
  return useSyncExternalStore(subscribe, getSnapshot, () => null)
}
