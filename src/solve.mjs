// Equal footprints. One layout on all sheets. Blank positions are permitted.
export function solve({slots, qty, extra}) {
  const valid = (x,min,max) => Number.isSafeInteger(x) && x >= min && x <= max
  if (!valid(slots,1,24) || !Array.isArray(qty) || !Array.isArray(extra)
        || !valid(qty.length,1,24) || extra.length !== qty.length
        || !Array.from(qty).every(q => valid(q,1,100000))
        || !Array.from(extra).every(e => valid(e,0,100000))) {
    throw new RangeError('Need 1–24 slots, 1–24 quantities in 1–100000 and one allowance in 0–100000 per design.')
  }
  if (qty.length > slots) return null
  const sum = a => a.reduce((x,y) => x+y,0)
  const top = qty.map((q,i) => q + extra[i])
  const lower = Math.ceil(sum(qty)/slots)
  const upper = Math.min(...top)
  for (let sheets=lower; sheets<=upper; sheets++) {
    const layout = qty.map(q => Math.ceil(q/sheets))
    const blank = slots - sum(layout)
    if (blank < 0) continue
    const printed = layout.map(k => k*sheets)
    if (printed.some((n,i) => n > top[i])) continue
    return {sheets,layout,blank,printed,excess:printed.map((n,i) => n-qty[i])}
  }
  return null
}
