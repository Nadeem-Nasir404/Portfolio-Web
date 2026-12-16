"use client"

import type { Favorite } from "./manual-form"
import { SubmitForm } from "./submit-form"

/** Upload the receipt first. The same fields confirm what the scan filled in. */
export function AddPurchase({
  buyerId,
  mode,
}: {
  buyerId: string
  mode: "blob" | "local"
  favorites: Favorite[]
}) {
  return <SubmitForm buyerId={buyerId} mode={mode} />
}
