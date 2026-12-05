import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)
const EMPTY = { id: null, items: [], discount: 0 }

function normalize(cart) {
  if (!cart) return EMPTY
  return {
    id: cart._id,
    discount: Number(cart.discount) || 0,
    items: (cart.cartItems || []).map((i) => ({
      id: i._id,
      productId: typeof i.product === 'object' && i.product ? i.product._id : i.product,
      quantity: i.quantity,
      price: Number(i.price) || 0,
    })),
  }
}

export function CartProvider({ children }) {
  const { user, api } = useAuth()
  const [cart, setCart] = useState(EMPTY)
  // 'ready' is true only once the cart for the current user has been fetched.
  const [readyFor, setReadyFor] = useState(undefined)
  const userId = user?.userId ?? null
  const ready = readyFor === userId

  const refresh = useCallback(async () => {
    if (!user) {
      setCart(EMPTY)
      setReadyFor(null)
      return
    }
    try {
      const data = await api.get('/cart')
      setCart(normalize(data.cart))
    } catch {
      setCart(EMPTY)
    } finally {
      setReadyFor(user.userId)
    }
  }, [user, api])

  useEffect(() => {
    refresh()
  }, [refresh])

  // Different endpoints name the cart differently in their response.
  const pick = (d) => d.cart || d.isCartExist

  const add = useCallback(
    async (productId) => {
      const data = await api.post('/cart', { product: productId })
      setCart(normalize(pick(data)))
    },
    [api],
  )

  const setQuantity = useCallback(
    async (productId, quantity) => {
      const data = await api.put('/cart', { product: productId, quantity })
      setCart(normalize(pick(data)))
    },
    [api],
  )

  const remove = useCallback(
    async (itemId) => {
      const data = await api.del(`/cart/${itemId}`)
      setCart(normalize(data.cart))
    },
    [api],
  )

  const applyCoupon = useCallback(
    async (code) => {
      const data = await api.put(`/cart/${encodeURIComponent(code)}`)
      setCart(normalize(data.cart))
    },
    [api],
  )

  const totals = useMemo(() => {
    const subtotal = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0)
    const saved = Math.round((subtotal * cart.discount) / 100)
    return { subtotal, saved, total: subtotal - saved }
  }, [cart])

  const count = useMemo(() => cart.items.reduce((n, i) => n + i.quantity, 0), [cart])

  const value = useMemo(
    () => ({ cart, count, totals, ready, refresh, add, setQuantity, remove, applyCoupon }),
    [cart, count, totals, ready, refresh, add, setQuantity, remove, applyCoupon],
  )
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
