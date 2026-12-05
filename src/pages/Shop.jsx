import { useMemo, useState } from 'react'
import ProductCard from '../components/ProductCard'
import { EmptyState, ErrorState } from '../components/State'
import { useCatalog } from '../context/CatalogContext'
import { pricing } from '../lib/format'

const PAGE_SIZE = 8
const SORTS = {
  featured: { label: 'Featured', fn: null },
  low: { label: 'Price: low to high', fn: (a, b) => pricing(a).now - pricing(b).now },
  high: { label: 'Price: high to low', fn: (a, b) => pricing(b).now - pricing(a).now },
  popular: { label: 'Best selling', fn: (a, b) => (b.sold || 0) - (a.sold || 0) },
}

export default function Shop() {
  const { status, products, categories, error, reload } = useCatalog()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [sort, setSort] = useState('featured')
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list = products.filter((p) => {
      if (category && (p.category?._id || p.category) !== category) return false
      if (!q) return true
      return p.title.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q)
    })
    const fn = SORTS[sort].fn
    if (fn) list = [...list].sort(fn)
    return list
  }, [products, query, category, sort])

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, pages)
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)

  const change = (setter) => (v) => {
    setter(v)
    setPage(1)
  }
  const clear = () => {
    setQuery('')
    setCategory('')
    setSort('featured')
    setPage(1)
  }

  if (status === 'error') return <ErrorState message={error} onRetry={reload} />

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <label htmlFor="search" className="sr-only">
            Search products
          </label>
          <input
            id="search"
            type="search"
            value={query}
            onChange={(e) => change(setQuery)(e.target.value)}
            placeholder="Search products"
            className="w-full rounded-md border border-line bg-white px-4 py-3 text-base placeholder:text-muted"
          />
        </div>
        <div>
          <label htmlFor="sort" className="sr-only">
            Sort products
          </label>
          <select
            id="sort"
            value={sort}
            onChange={(e) => change(setSort)(e.target.value)}
            className="w-full rounded-md border border-line bg-white px-4 py-3 text-base sm:w-auto"
          >
            {Object.entries(SORTS).map(([key, s]) => (
              <option key={key} value={key}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {categories.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Categories">
          {[{ _id: '', name: 'All' }, ...categories].map((c) => (
            <button
              key={c._id || 'all'}
              onClick={() => change(setCategory)(c._id)}
              aria-pressed={category === c._id}
              className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${
                category === c._id ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-ink'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      <p className="mt-6 text-sm text-muted" aria-live="polite">
        {status === 'loading' ? 'Loading products…' : `${filtered.length} ${filtered.length === 1 ? 'product' : 'products'}`}
      </p>

      <div className="mt-3 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4">
        {status === 'loading'
          ? Array.from({ length: 8 }, (_, i) => <div key={i} className="aspect-[3/4] rounded-lg border border-line bg-white" />)
          : visible.map((p) => <ProductCard key={p._id} product={p} />)}
      </div>

      {status === 'ready' && filtered.length === 0 && (
        <div className="mt-6">
          <EmptyState
            title="No products match"
            text="Try a different search or category."
            action={{ label: 'Clear filters', onClick: clear }}
          />
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Pages" className="mt-8 flex items-center justify-center gap-2">
          <button
            onClick={() => setPage(current - 1)}
            disabled={current === 1}
            className="rounded-md border border-line bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40"
          >
            Previous
          </button>
          <span className="px-2 text-sm text-muted">
            Page {current} of {pages}
          </span>
          <button
            onClick={() => setPage(current + 1)}
            disabled={current === pages}
            className="rounded-md border border-line bg-white px-4 py-2 text-sm font-semibold disabled:opacity-40"
          >
            Next
          </button>
        </nav>
      )}
    </div>
  )
}
