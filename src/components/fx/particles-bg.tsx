"use client"

import Particles, { ParticlesProvider, useParticlesProvider } from "@tsparticles/react"
import { loadSlim } from "@tsparticles/slim"
import { useReducedMotion } from "framer-motion"
import { useTheme } from "next-themes"
import { useEffect, useMemo, useState, useSyncExternalStore } from "react"

const noop = () => () => {}

function token(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

/** Fixed particle network behind the whole site. Off for reduced motion. */
export function ParticlesBg() {
  const reduce = useReducedMotion()
  const { resolvedTheme } = useTheme()
  // The theme and motion setting are only known in the browser, so render
  // nothing until after hydration to keep server and client markup equal.
  const mounted = useSyncExternalStore(noop, () => true, () => false)

  if (!mounted || reduce) return null
  if (resolvedTheme === "light") return null

  return (
    <ParticlesProvider
      init={async (engine) => {
        await loadSlim(engine)
      }}
    >
      <Field />
    </ParticlesProvider>
  )
}

/** Canvas particles only in dark mode, and only after the page is idle. Light mode uses CSS. */
export function DeferredParticles() {
  const { resolvedTheme } = useTheme()
  const mounted = useSyncExternalStore(noop, () => true, () => false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!mounted || resolvedTheme !== "dark") return
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
      cancelIdleCallback?: (id: number) => void
    }
    let idle = 0
    let timer = 0
    const start = () => setReady(true)
    if (win.requestIdleCallback) idle = win.requestIdleCallback(start, { timeout: 4000 })
    else timer = window.setTimeout(start, 2500)
    return () => {
      if (idle) win.cancelIdleCallback?.(idle)
      if (timer) window.clearTimeout(timer)
    }
  }, [mounted, resolvedTheme])

  if (!ready || resolvedTheme === "light") return null
  return <ParticlesBg />
}

function Field() {
  const { loaded } = useParticlesProvider()

  const options = useMemo(() => {
    const small = typeof window !== "undefined" && window.innerWidth < 768
    const primary = token("--primary")
    const accent = token("--chart-2")
    return {
      fullScreen: { enable: false },
      background: { color: { value: "transparent" } },
      fpsLimit: 50,
      detectRetina: true,
      particles: {
        number: { value: small ? 18 : 36, density: { enable: true, width: 1200, height: 1200 } },
        color: { value: [primary, accent] },
        links: { enable: true, color: primary, opacity: 0.14, distance: 140, width: 1 },
        move: { enable: true, speed: 0.28, outModes: { default: "out" as const } },
        opacity: { value: { min: 0.15, max: 0.45 } },
        size: { value: { min: 0.7, max: 1.6 } },
      },
      interactivity: {
        detectsOn: "window" as const,
        events: { onHover: { enable: !small, mode: "grab" } },
        modes: { grab: { distance: 160, links: { opacity: 0.3 } } },
      },
    }
  }, [])

  if (!loaded) return null

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10"
    >
      <Particles id="bg-particles" options={options} className="size-full" />
    </div>
  )
}
