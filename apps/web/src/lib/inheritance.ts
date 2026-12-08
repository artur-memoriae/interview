import type { Heir } from '@interview/api'

export type HeirWithAmount = Heir & { amount: number }

/** Splits the estate value among the heirs, proportionally to their shares. */
export function splitEstate(h: Heir[], v: number): HeirWithAmount[] {
  const t = h.reduce((a, x) => a + x.share, 0)
  return h.map((x) => {
    const q = t > 0 ? (v * x.share) / t / 1000 : 0
    return { ...x, amount: Math.round(q) * 1000 }
  })
}
