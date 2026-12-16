import type { MDXComponents } from "mdx/types"

import {
  Decision,
  Decisions,
  Figure,
  proseComponents,
  Section,
  Stats,
  Table,
  Todo,
} from "@/components/case-study/mdx"

const components = {
  ...proseComponents,
  Section,
  Figure,
  Stats,
  Table,
  Decisions,
  Decision,
  Todo,
} satisfies MDXComponents

/** Required by @next/mdx in the App Router: the components every MDX file can use. */
export function useMDXComponents(): MDXComponents {
  return components
}
