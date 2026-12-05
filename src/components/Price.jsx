import { formatMoney, pricing } from '../lib/format'

export default function Price({ product, size = 'md' }) {
  const { now, was, off } = pricing(product)
  const big = size === 'lg' ? 'text-5xl' : 'text-3xl'
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
      <span className={`font-display font-extrabold leading-none tracking-tight ${big}`}>{formatMoney(now)}</span>
      {was && (
        <>
          <s className="text-sm text-muted">{formatMoney(was)}</s>
          <span className="rounded bg-mark px-1.5 py-0.5 text-xs font-bold">{off}% off</span>
        </>
      )}
    </div>
  )
}
