import type { Heir } from '@interview/api'

export type HeirWithAmount = Heir & { amount: number }

/** Splits the estate value among the heirs, proportionally to their shares. */
export function splitEstate(h: Heir[], v: number): HeirWithAmount[] {
  const t = h.reduce((a, x) => a + x.share, 0)
  return h.map((x) => ({ ...x, amount: t > 0 ? Math.round((v * x.share) / t) : 0 }))
}
