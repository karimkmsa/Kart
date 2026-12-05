import { useState } from 'react'
import { Link } from 'react-router-dom'
import ProductImage from '../components/ProductImage'
import { EmptyState, PageTitle } from '../components/State'
import { useCart } from '../context/CartContext'
import { useCatalog } from '../context/CatalogContext'
import { useToast } from '../context/ToastContext'
import { formatMoney } from '../lib/format'

export function Summary({ children }) {
  const { totals, cart } = useCart()
  return (
    <aside className="h-fit rounded-lg border border-line bg-white p-5">
      <h2 className="font-display text-xl font-bold">Order summary</h2>
      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between">
          <dt>Subtotal</dt>
          <dd>{formatMoney(totals.subtotal)}</dd>
        </div>
        {cart.discount > 0 && (
          <div className="flex justify-between">
            <dt>Coupon ({cart.discount}% off)</dt>
            <dd>-{formatMoney(totals.saved)}</dd>
          </div>
        )}
        <div className="flex justify-between border-t border-line pt-3 text-base font-bold">
          <dt>Total</dt>
          <dd className="font-display text-2xl">{formatMoney(totals.total)}</dd>
        </div>
      </dl>
      {children}
    </aside>
  )
}

export default function Cart() {
  const { cart, ready, setQuantity, add, remove, applyCoupon } = useCart()
  const { byId } = useCatalog()
  const notify = useToast()
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)

  const run = async (fn, errorText) => {
    setBusy(true)
    try {
      await fn()
    } catch (e) {
      notify(errorText || e.message, 'error')
    } finally {
      setBusy(false)
    }
  }

  const coupon = (e) => {
    e.preventDefault()
    if (!code.trim()) return
    run(async () => {
      await applyCoupon(code.trim())
      notify('Coupon applied')
      setCode('')
    }, "That coupon code isn't valid.")
  }

  if (!ready) return <p className="text-muted">Loading your cart…</p>

  if (cart.items.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        text="Add something you like and it will show up here."
        action={{ label: 'Browse products', to: '/' }}
      />
    )
  }

  return (
    <div>
      <PageTitle>Your cart</PageTitle>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <ul className="divide-y divide-line rounded-lg border border-line bg-white">
          {cart.items.map((item) => {
            const p = byId.get(item.productId)
            const title = p?.title || 'Product'
            return (
              <li key={item.id} className="flex gap-4 p-4">
                <ProductImage src={p?.imgCover} alt={title} className="size-24 shrink-0 rounded-md" />
                <div className="flex flex-1 flex-col gap-2">
                  <div className="flex items-start justify-between gap-3">
                    <Link to={`/product/${item.productId}`} className="font-semibold hover:underline">
                      {title}
                    </Link>
                    <p className="font-display text-xl font-bold">{formatMoney(item.price * item.quantity)}</p>
                  </div>
                  <p className="text-sm text-muted">{formatMoney(item.price)} each</p>
                  <div className="mt-auto flex items-center gap-4">
                    <div className="flex items-center rounded-md border border-line" role="group" aria-label={`Quantity of ${title}`}>
                      <button
                        aria-label="Decrease quantity"
                        disabled={busy || item.quantity <= 1}
                        onClick={() => run(() => setQuantity(item.productId, item.quantity - 1))}
                        className="px-3 py-1.5 text-lg disabled:opacity-30"
                      >
                        −
                      </button>
                      <span className="min-w-8 text-center text-sm font-semibold" aria-live="polite">
                        {item.quantity}
                      </span>
                      <button
                        aria-label="Increase quantity"
                        disabled={busy || (p && item.quantity >= p.quantity)}
                        onClick={() => run(() => add(item.productId))}
                        className="px-3 py-1.5 text-lg disabled:opacity-30"
                      >
                        +
                      </button>
                    </div>
                    <button
                      disabled={busy}
                      onClick={() => run(() => remove(item.id))}
                      className="text-sm font-semibold text-danger hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>

        <Summary>
          <form onSubmit={coupon} className="mt-5">
            <label htmlFor="coupon" className="text-sm font-semibold">
              Coupon code
            </label>
            <div className="mt-1 flex gap-2">
              <input
                id="coupon"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="min-w-0 flex-1 rounded-md border border-line px-3 py-2"
              />
              <button disabled={busy} className="rounded-md bg-ink px-4 py-2 text-sm font-bold text-white disabled:opacity-50">
                Apply
              </button>
            </div>
          </form>
          <Link
            to="/checkout"
            className="mt-5 block rounded-md bg-accent px-5 py-3 text-center font-bold text-white hover:bg-accent-deep"
          >
            Go to checkout
          </Link>
        </Summary>
      </div>
    </div>
  )
}
