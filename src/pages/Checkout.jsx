import { useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { PageTitle } from '../components/State'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { Summary } from './Cart'

export default function Checkout() {
  const { api } = useAuth()
  const { cart, refresh, ready } = useCart()
  const placed = useRef(false)
  const navigate = useNavigate()
  const [address, setAddress] = useState({ city: '', street: '' })
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')

  if (!ready) return <p className="text-muted">Loading checkout…</p>
  if (cart.items.length === 0 && !placed.current) return <Navigate to="/cart" replace />

  const set = (key) => (e) => setAddress({ ...address, [key]: e.target.value })

  async function submit(method) {
    setError('')
    if (!address.city.trim() || !address.street.trim()) {
      setError('Enter your city and street so we know where to deliver.')
      return
    }
    setBusy(method)
    const shippingAddress = { city: address.city.trim(), street: address.street.trim() }
    try {
      if (method === 'cash') {
        await api.post(`/order/${cart.id}`, { shippingAddress })
        placed.current = true
        await refresh()
        navigate('/orders', { state: { placed: true } })
      } else {
        const data = await api.post(`/order/checkout/${cart.id}`, { shippingAddress })
        const url = data.session?.url
        if (!url) throw new Error('Stripe did not return a payment page. Try again.')
        window.location.assign(url)
      }
    } catch (e) {
      setError(e.message)
      setBusy('')
    }
  }

  return (
    <div>
      <PageTitle>Checkout</PageTitle>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <form
          onSubmit={(e) => e.preventDefault()}
          className="rounded-lg border border-line bg-white p-5"
          aria-describedby={error ? 'checkout-error' : undefined}
        >
          <h2 className="font-display text-xl font-bold">Delivery address</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="city" className="text-sm font-semibold">
                City
              </label>
              <input id="city" autoComplete="address-level2" value={address.city} onChange={set('city')} className="mt-1 w-full rounded-md border border-line px-3 py-2.5" />
            </div>
            <div>
              <label htmlFor="street" className="text-sm font-semibold">
                Street
              </label>
              <input id="street" autoComplete="street-address" value={address.street} onChange={set('street')} className="mt-1 w-full rounded-md border border-line px-3 py-2.5" />
            </div>
          </div>
          {error && (
            <p id="checkout-error" role="alert" className="mt-4 text-sm font-semibold text-danger">
              {error}
            </p>
          )}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => submit('card')}
              disabled={!!busy}
              className="rounded-md bg-accent px-6 py-3 font-bold text-white hover:bg-accent-deep disabled:opacity-60"
            >
              {busy === 'card' ? 'Opening payment page…' : 'Pay by card'}
            </button>
            <button
              onClick={() => submit('cash')}
              disabled={!!busy}
              className="rounded-md border border-ink px-6 py-3 font-bold hover:bg-canvas disabled:opacity-60"
            >
              {busy === 'cash' ? 'Placing order…' : 'Pay on delivery'}
            </button>
          </div>
        </form>
        <Summary />
      </div>
    </div>
  )
}
