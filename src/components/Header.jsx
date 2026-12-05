import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

const link = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-semibold transition-colors ${isActive ? 'bg-ink text-white' : 'hover:bg-canvas'}`

export default function Header() {
  const { user, signOut } = useAuth()
  const { count } = useCart()

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link to="/" className="font-display text-3xl font-extrabold tracking-tight">
          Kart
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1">
          {user && (
            <NavLink to="/orders" className={link}>
              Orders
            </NavLink>
          )}
          <NavLink to="/cart" className={link}>
            Cart
            {count > 0 && (
              <span className="ml-2 inline-flex min-w-6 items-center justify-center rounded-full bg-mark px-1.5 text-xs font-bold text-ink">
                {count}
              </span>
            )}
          </NavLink>
          {user ? (
            <button onClick={signOut} className="rounded-md px-3 py-2 text-sm font-semibold hover:bg-canvas">
              Sign out
            </button>
          ) : (
            <NavLink to="/login" className={link}>
              Sign in
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  )
}
