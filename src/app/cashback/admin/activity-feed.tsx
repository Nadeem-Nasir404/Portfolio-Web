"use client"

import { motion, useReducedMotion } from "framer-motion"
import { UserPlusIcon } from "lucide-react"
import { useEffect, useState } from "react"

import { FirmMark } from "../_components/firm-mark"

type Item = { id: string; kind: "signup" | "claim"; title: string; detail: string; at: string; firm?: string | null }

export function ActivityFeed() {
  const reduce = useReducedMotion()
  const [items, setItems] = useState<Item[]>([])
  const [fresh, setFresh] = useState<string[]>([])

  useEffect(() => {
    let stop = false
    const load = async () => {
      const res = await fetch("/cashback/admin/activity", { cache: "no-store" })
      if (!res.ok) return
      const data = (await res.json()) as { items: Item[] }
      if (stop) return
      setItems((prev) => {
        const known = new Set(prev.map((item) => item.id))
        setFresh(data.items.filter((item) => prev.length && !known.has(item.id)).map((item) => item.id))
        return data.items
      })
    }
    void load()
    const timer = window.setInterval(() => void load(), 30_000)
    return () => {
      stop = true
      window.clearInterval(timer)
    }
  }, [])

  return (
    <section className="surface rounded-2xl p-5">
      <h2 className="text-lg font-semibold">Live activity</h2>
      <p className="mb-3 text-sm text-muted-foreground">Newest signups and claims. Refreshes every 30 seconds.</p>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing yet.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map((item) => (
            <motion.li
              key={item.id}
              initial={reduce || !fresh.includes(item.id) ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-between gap-3 rounded-xl border px-3 py-2"
            >
              <span className="flex min-w-0 items-center gap-3">
                {item.firm ? (
                  <FirmMark name={item.firm} className="size-8 rounded-lg text-[10px]" />
                ) : (
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground" aria-hidden>
                    <UserPlusIcon className="size-4" />
                  </span>
                )}
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{item.title}</span>
                  <span className="block text-xs text-muted-foreground capitalize">{item.detail}</span>
                </span>
              </span>
              <span className="text-xs text-muted-foreground">{new Date(item.at).toLocaleDateString()}</span>
            </motion.li>
          ))}
        </ul>
      )}
    </section>
  )
}
