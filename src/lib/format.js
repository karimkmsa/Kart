const money = new Intl.NumberFormat('en-EG', {
  style: 'currency',
  currency: 'EGP',
  maximumFractionDigits: 0,
})

export const formatMoney = (n) => money.format(Number(n) || 0)

export function pricing(p) {
  const price = Number(p.price) || 0
  const sale = Number(p.priceAfterDiscount)
  const hasSale = sale > 0 && sale < price
  return {
    now: hasSale ? sale : price,
    was: hasSale ? price : null,
    off: hasSale ? Math.round((1 - sale / price) * 100) : 0,
  }
}

export const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''
