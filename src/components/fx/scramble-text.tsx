"use client"

import { useReducedMotion } from "framer-motion"
import { useEffect, useState } from "react"

const glyphs = "!<>-_\\/[]{}=+*^?#01"

/** Decodes into `text` with a short scramble. Static for reduced motion. */
export function ScrambleText({ text, className }: { text: string; className?: string }) {
  const reduce = useReducedMotion()
  const [shown, setShown] = useState(text)

  useEffect(() => {
    if (reduce) return
    let frame = 0
    const total = 28
    const id = window.setInterval(() => {
      frame += 1
      const settled = Math.floor((frame / total) * text.length)
      setShown(
        text
          .split("")
          .map((char, index) =>
            index < settled || char === " "
              ? char
              : glyphs[Math.floor(Math.random() * glyphs.length)],
          )
          .join(""),
      )
      if (frame >= total) {
        window.clearInterval(id)
        setShown(text)
      }
    }, 38)
    return () => window.clearInterval(id)
  }, [text, reduce])

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>{shown}</span>
    </span>
  )
}
