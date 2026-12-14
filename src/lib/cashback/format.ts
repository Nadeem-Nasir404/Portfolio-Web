const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

export function formatUsd(cents: number) {
  return usd.format(cents / 100)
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
