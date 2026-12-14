/** What a percent-off code saves on a challenge price, in whole cents. */
export function savings(priceCents: number, percent: number) {
  const save = Math.round((priceCents * percent) / 100)
  return { save, pay: priceCents - save }
}
