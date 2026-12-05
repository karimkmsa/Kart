import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { request } from '../lib/api'

const CatalogContext = createContext(null)

// The API returns products 4 at a time, so we walk the pages once and keep
// everything in memory. Search, filters and sorting then run instantly in the browser.
async function loadAllProducts() {
  const seen = new Map()
  for (let page = 1; page <= 30; page++) {
    const data = await request(`/product?page=${page}`)
    const items = data.results || []
    let added = 0
    for (const p of items) {
      if (!seen.has(p._id)) {
        seen.set(p._id, p)
        added++
      }
    }
    if (items.length < 4 || added === 0) break
  }
  return [...seen.values()]
}

export function CatalogProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', products: [], categories: [], error: '' })

  const load = useCallback(async () => {
    setState((s) => ({ ...s, status: 'loading', error: '' }))
    try {
      const [products, cats] = await Promise.all([loadAllProducts(), request('/category')])
      setState({ status: 'ready', products, categories: cats.results || [], error: '' })
    } catch (e) {
      setState({ status: 'error', products: [], categories: [], error: e.message })
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const byId = useMemo(() => new Map(state.products.map((p) => [p._id, p])), [state.products])
  const value = useMemo(() => ({ ...state, byId, reload: load }), [state, byId, load])
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

export const useCatalog = () => useContext(CatalogContext)
