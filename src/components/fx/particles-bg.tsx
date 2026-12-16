"use client"

import Particles, { ParticlesProvider, useParticlesProvider } from "@tsparticles/react"
import { loadSlim } from "@tsparticles/slim"
import { useReducedMotion } from "framer-motion"
import { useTheme } from "next-themes"
import { useMemo, useSyncExternalStore } from "react"

const noop = () => () => {}

/** Colours and strength per theme: cyan on navy, deeper blue on white. */
const looks = {
  dark: { dots: ["#5ad7ff", "#6fb6ff", "#9fb3ff"], link: "#5ad7ff", linkOpacity: 0.13, hover: 0.35, min: 0.15, max: 0.55 },
  light: { dots: ["#c5d3de", "#d5dee6", "#e4ebf0"], link: "#b7c6d2", linkOpacity: 0.06, hover: 0.12, min: 0.08, max: 0.2 },
}

/** Fixed particle network behind the whole site. Off for reduced motion. */
export function ParticlesBg() {
  const reduce = useReducedMotion()
  const { resolvedTheme } = useTheme()
  // The theme and motion setting are only known in the browser, so render
  // nothing until after hydration to keep server and client markup equal.
  const mounted = useSyncExternalStore(noop, () => true, () => false)

  if (!mounted || reduce) return null
  const theme = resolvedTheme === "light" ? "light" : "dark"

  return (
    <ParticlesProvider
      init={async (engine) => {
        await loadSlim(engine)
      }}
    >
      {/* The engine reads its colours once, so a theme change remounts it. */}
      <Field key={theme} theme={theme} />
    </ParticlesProvider>
  )
}

function Field({ theme }: { theme: keyof typeof looks }) {
  const { loaded } = useParticlesProvider()

  const options = useMemo(() => {
    const small = typeof window !== "undefined" && window.innerWidth < 768
    const look = looks[theme]
    return {
      fullScreen: { enable: false },
      background: { color: { value: "transparent" } },
      fpsLimit: 50,
      detectRetina: true,
      particles: {
        number: {
          value: theme === "light" ? (small ? 10 : 22) : small ? 26 : 62,
          density: { enable: true, width: theme === "light" ? 1400 : 1000, height: theme === "light" ? 1400 : 1000 },
        },
        color: { value: look.dots },
        links: { enable: true, color: look.link, opacity: look.linkOpacity, distance: 150, width: 1 },
        move: { enable: true, speed: 0.35, outModes: { default: "out" as const } },
        opacity: { value: { min: look.min, max: look.max } },
        size: { value: theme === "light" ? { min: 0.5, max: 1.2 } : { min: 0.8, max: 2 } },
      },
      interactivity: {
        detectsOn: "window" as const,
        events: { onHover: { enable: !small, mode: "grab" } },
        modes: { grab: { distance: 170, links: { opacity: look.hover } } },
      },
    }
  }, [theme])

  if (!loaded) return null

  return (
    <div
      aria-hidden
      className={
        theme === "light"
          ? "pointer-events-none fixed inset-0 -z-10 opacity-60 [mask-image:radial-gradient(ellipse_at_center,transparent_0%,transparent_42%,black_80%)]"
          : "pointer-events-none fixed inset-0 -z-10"
      }
    >
      <Particles id={`bg-particles-${theme}`} options={options} className="size-full" />
    </div>
  )
}
