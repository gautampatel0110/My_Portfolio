/** Fixed film grain (static texture, 4% Night / 3% Day) + soft vignette. */
export function Grain() {
  return (
    <>
      <div aria-hidden className="vignette" />
      <div aria-hidden className="grain" />
    </>
  )
}
