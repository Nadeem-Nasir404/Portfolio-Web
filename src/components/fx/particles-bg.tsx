"use client"

import Particles, { ParticlesProvider, useParticlesProvider } from "@tsparticles/react"
import { loadSlim } from "@tsparticles/slim"
import { useReducedMotion } from "framer-motion"
import { useTheme } from "next-themes"
import { useMemo, useSyncExternalStore } from "react"

const noop = () => () => {}

/** Fixed particle network behind the whole site. Dark theme only, off for reduced motion. */
export function ParticlesBg() {
  const reduce = useReducedMotion()
  const { resolvedTheme } = useTheme()
  // The theme and motion setting are only known in the browser, so render
  // nothing until after hydration to keep server and client markup equal.
  const mounted = useSyncExternalStore(noop, () => true, () => false)

  if (!mounted || reduce || resolvedTheme === "light") return null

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

function Field() {
  const { loaded } = useParticlesProvider()

  const options = useMemo(() => {
    const small = typeof window !== "undefined" && window.innerWidth < 768
    return {
      fullScreen: { enable: false },
      background: { color: { value: "transparent" } },
      fpsLimit: 50,
      detectRetina: true,
      particles: {
        number: { value: small ? 26 : 62, density: { enable: true, width: 1000, height: 1000 } },
        color: { value: ["#5ad7ff", "#6fb6ff", "#9fb3ff"] },
        links: { enable: true, color: "#5ad7ff", opacity: 0.13, distance: 150, width: 1 },
        move: { enable: true, speed: 0.35, outModes: { default: "out" as const } },
        opacity: { value: { min: 0.15, max: 0.55 } },
        size: { value: { min: 0.8, max: 2 } },
      },
      interactivity: {
        detectsOn: "window" as const,
        events: { onHover: { enable: !small, mode: "grab" } },
        modes: { grab: { distance: 170, links: { opacity: 0.35 } } },
      },
    }
  }, [])

  if (!loaded) return null

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      <Particles id="bg-particles" options={options} className="size-full" />
    </div>
  )
}
