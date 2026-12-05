import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { EmptyState, PageTitle } from '../components/State'
import { useAuth } from '../context/AuthContext'
import { useCatalog } from '../context/CatalogContext'
import { formatDate, formatMoney } from '../lib/format'

export default function Orders() {
  const { api } = useAuth()
  const { byId } = useCatalog()
  const { state } = useLocation()
  const [orders, setOrders] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/order')
      .then((d) => {
        const o = d.order
        setOrders(Array.isArray(o) ? o : o ? [o] : [])
      })
      .catch((e) => setError(e.message))
  }, [api])

  if (error) return <p role="alert" className="font-semibold text-danger">{error}</p>
  if (!orders) return <p className="text-muted">Loading your orders…</p>

  return (
    <div>
      <PageTitle>Your orders</PageTitle>
      {state?.placed && (
        <p role="status" className="mt-4 rounded-md bg-mark px-4 py-3 text-sm font-semibold">
          Order placed. You'll pay when it arrives.
        </p>
      )}
      {orders.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="No orders yet" text="Orders you place will be listed here." action={{ label: 'Browse products', to: '/' }} />
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {orders.map((o) => (
            <li key={o._id} className="rounded-lg border border-line bg-white p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm text-muted">Placed {formatDate(o.createdAt)}</p>
                <p className="font-display text-2xl font-bold">{formatMoney(o.totalOrderPrice)}</p>
              </div>
              <ul className="mt-3 divide-y divide-line text-sm">
                {(o.cartItems || []).map((i) => {
                  const pid = typeof i.product === 'object' && i.product ? i.product._id : i.product
                  const title = i.product?.title || byId.get(pid)?.title || 'Product'
                  return (
                    <li key={i._id} className="flex justify-between py-2">
                      <span>
                        {title} <span className="text-muted">× {i.quantity}</span>
                      </span>
                      <span>{formatMoney(i.price * i.quantity)}</span>
                    </li>
                  )
                })}
              </ul>
              <p className="mt-3 text-sm text-muted">
                {o.paymentMethod === 'credit' || o.isPaid ? 'Paid by card' : 'Pay on delivery'}
                {o.shippingAddress?.city && ` · ${o.shippingAddress.street}, ${o.shippingAddress.city}`}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
