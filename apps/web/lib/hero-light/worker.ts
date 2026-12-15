/**
 * Runs the hero light off the main thread: context creation, shader compile
 * and every frame happen here, on the OffscreenCanvas the page transfers in.
 */

import {
  createLightRenderer,
  type LightInput,
  type LightOutput,
  type LightRenderer,
  type LightState,
} from "@/lib/hero-light/renderer"

export type WorkerInit = { type: "init"; canvas: OffscreenCanvas; state: LightState }

// The app's TS lib is DOM; type only the worker globals this file uses.
const scope = self as unknown as {
  postMessage: (message: LightOutput) => void
  onmessage: ((event: MessageEvent<WorkerInit | LightInput>) => void) | null
}

let renderer: LightRenderer | null = null

scope.onmessage = (event) => {
  const message = event.data
  if (message.type === "init") {
    renderer?.dispose()
    renderer = createLightRenderer(message.canvas, message.state, (output) =>
      scope.postMessage(output)
    )
    return
  }
  renderer?.handle(message)
}
