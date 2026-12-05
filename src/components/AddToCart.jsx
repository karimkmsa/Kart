import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'

export default function AddToCart({ product, className = '' }) {
  const { user } = useAuth()
  const { add } = useCart()
  const notify = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [busy, setBusy] = useState(false)
  const soldOut = product.quantity <= 0

  async function onClick() {
    if (!user) {
      navigate('/login', { state: { from: location.pathname } })
      return
    }
    setBusy(true)
    try {
      await add(product._id)
      notify('Added to cart')
    } catch (e) {
      notify(e.message, 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      onClick={onClick}
      disabled={busy || soldOut}
      className={`rounded-md bg-accent px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-accent-deep disabled:cursor-not-allowed disabled:bg-line disabled:text-muted ${className}`}
    >
      {soldOut ? 'Sold out' : busy ? 'Adding…' : 'Add to cart'}
    </button>
  )
}
