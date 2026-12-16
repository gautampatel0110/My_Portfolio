import { Hero } from "@/components/hero/hero"
import { About } from "@/components/sections/about"
import { Contact } from "@/components/sections/contact"
import { Experience } from "@/components/sections/experience"
import { Toolbox } from "@/components/sections/toolbox"
import { Work } from "@/components/sections/work"

export default function Page() {
  return (
    <main id="main" tabIndex={-1} className="focus-visible:outline-none">
      <Hero />
      <Work />
      <Experience />
      <About />
      <Toolbox />
      <Contact />
    </main>
  )
}
