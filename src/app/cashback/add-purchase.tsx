"use client"

import { ManualForm, type Favorite } from "./manual-form"

/** Firm, account size, total paid and the receipt. The receipt scan fills and checks the fields. */
export function AddPurchase({
  buyerId,
  mode,
  favorites,
  nextRates,
}: {
  buyerId: string
  mode: "blob" | "local"
  favorites: Favorite[]
  nextRates: Record<string, number>
}) {
  return <ManualForm buyerId={buyerId} mode={mode} favorites={favorites} nextRates={nextRates} />
}
