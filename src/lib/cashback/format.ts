const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

const usdCents = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** Whole dollars print without decimals; anything else always shows two ($19.90, not $19.9). */
export function formatUsd(cents: number) {
  // Amounts are whole cents. Rounding here means a stray fraction can never print past two decimals.
  const whole = Math.round(Number(cents) || 0)
  return (whole % 100 === 0 ? usd : usdCents).format(whole / 100)
}

export function formatRate(bp: number) {
  const pct = bp / 100
  return `${Number.isInteger(pct) ? pct : pct.toFixed(2)}%`
}

export function formatDate(isoDate: string) {
  const [y, m, d] = isoDate.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  })
}
