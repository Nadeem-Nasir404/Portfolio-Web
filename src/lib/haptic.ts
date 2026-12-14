/** A short buzz on phones that support it (Android). iOS browsers ignore it. */
export function haptic(ms = 8) {
  if (typeof navigator !== "undefined") navigator.vibrate?.(ms)
}
