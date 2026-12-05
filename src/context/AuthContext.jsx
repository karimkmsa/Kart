import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { ApiError, request } from '../lib/api'

const AuthContext = createContext(null)
const KEY = 'kart.token'

const readToken = () => {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}
const writeToken = (t) => {
  try {
    if (t) localStorage.setItem(KEY, t)
    else localStorage.removeItem(KEY)
  } catch {
    /* storage unavailable */
  }
}

function decode(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(decodeURIComponent(escape(atob(payload))))
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readToken)
  const user = useMemo(() => (token ? decode(token) : null), [token])

  const signOut = useCallback(() => {
    writeToken(null)
    setToken(null)
  }, [])

  const signIn = useCallback(async (email, password) => {
    try {
      const data = await request('/auth/signIn', { method: 'POST', body: { email, password } })
      writeToken(data.token)
      setToken(data.token)
    } catch (e) {
      // The API answers an unknown email with a 500 ("reading 'password'"), so treat it as bad credentials.
      if (e instanceof ApiError && (e.status === 401 || /reading 'password'/.test(e.message))) {
        throw new ApiError('Incorrect email or password.', 401)
      }
      throw e
    }
  }, [])

  const register = useCallback(
    async ({ name, email, password, phone }) => {
      await request('/auth/signup', { method: 'POST', body: { name, email, password, phone: phone || undefined } })
      await signIn(email, password)
    },
    [signIn],
  )

  // Authenticated request helper: adds the token and signs out when the token is rejected.
  const api = useMemo(() => {
    const call = async (path, opts = {}) => {
      try {
        return await request(path, { ...opts, token })
      } catch (e) {
        if (e instanceof ApiError && /jwt|token|signature/i.test(e.message)) {
          signOut()
          throw new ApiError('Your session expired. Sign in again.', 401)
        }
        throw e
      }
    }
    return {
      get: (p) => call(p),
      post: (p, body) => call(p, { method: 'POST', body }),
      put: (p, body) => call(p, { method: 'PUT', body }),
      del: (p) => call(p, { method: 'DELETE' }),
    }
  }, [token, signOut])

  const value = useMemo(() => ({ user, token, signIn, register, signOut, api }), [user, token, signIn, register, signOut, api])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
