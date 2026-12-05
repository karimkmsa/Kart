import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AuthForm({ mode }) {
  const isRegister = mode === 'register'
  const { user, signIn, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/'
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={from} replace />

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    if (isRegister && form.password.length < 6) {
      setError('Use a password with at least 6 characters.')
      return
    }
    setBusy(true)
    try {
      if (isRegister) await register(form)
      else await signIn(form.email, form.password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const field = 'mt-1 w-full rounded-md border border-line px-3 py-2.5'
  return (
    <div className="mx-auto max-w-sm">
      <h1 className="font-display text-4xl font-extrabold tracking-tight">{isRegister ? 'Create account' : 'Sign in'}</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-lg border border-line bg-white p-5">
        {isRegister && (
          <div>
            <label htmlFor="name" className="text-sm font-semibold">
              Name
            </label>
            <input id="name" required minLength={2} autoComplete="name" value={form.name} onChange={set('name')} className={field} />
          </div>
        )}
        <div>
          <label htmlFor="email" className="text-sm font-semibold">
            Email
          </label>
          <input id="email" type="email" required autoComplete="email" value={form.email} onChange={set('email')} className={field} />
        </div>
        <div>
          <label htmlFor="password" className="text-sm font-semibold">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            value={form.password}
            onChange={set('password')}
            className={field}
          />
        </div>
        {error && (
          <p role="alert" className="text-sm font-semibold text-danger">
            {error}
          </p>
        )}
        <button disabled={busy} className="w-full rounded-md bg-accent px-5 py-3 font-bold text-white hover:bg-accent-deep disabled:opacity-60">
          {busy ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-muted">
        {isRegister ? 'Already have an account? ' : 'New here? '}
        <Link to={isRegister ? '/login' : '/register'} state={location.state} className="font-semibold text-accent hover:underline">
          {isRegister ? 'Sign in' : 'Create an account'}
        </Link>
      </p>
    </div>
  )
}
