"use client"

import { useCallback } from "react"
import { usePathname, useRouter } from "next/navigation"

import { useSmoothScroll } from "@/components/layout/smooth-scroll"

/**
 * Go to a home-page section: smooth-scroll when already on "/", otherwise
 * navigate to "/#id" (Next scrolls to the hash on arrival).
 */
export function useGoToSection() {
  const pathname = usePathname()
  const router = useRouter()
  const { scrollTo } = useSmoothScroll()

  return useCallback(
    (id: string | null) => {
      if (pathname === "/") {
        if (id === null) {
          scrollTo(0)
          window.history.replaceState(null, "", "/")
          return
        }
        const el = document.getElementById(id)
        if (el) {
          scrollTo(el)
          window.history.replaceState(null, "", `#${id}`)
          return
        }
      }
      router.push(id ? `/#${id}` : "/")
    },
    [pathname, router, scrollTo]
  )
}
