import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import AddToCart from '../components/AddToCart'
import Price from '../components/Price'
import ProductImage from '../components/ProductImage'
import { EmptyState } from '../components/State'
import { useCatalog } from '../context/CatalogContext'
import { request } from '../lib/api'

export default function Product() {
  const { id } = useParams()
  const { byId, categories, status } = useCatalog()
  const cached = byId.get(id)
  const [fetched, setFetched] = useState(null)
  const [missing, setMissing] = useState(false)
  const [active, setActive] = useState(0)

  useEffect(() => {
    setActive(0)
    if (cached || status === 'loading') return
    request(`/product/${id}`)
      .then((d) => (d.results ? setFetched(d.results) : setMissing(true)))
      .catch(() => setMissing(true))
  }, [id, cached, status])

  const product = cached || fetched
  if (!product) {
    return missing || status === 'ready' ? (
      <EmptyState title="Product not found" text="It may have been removed." action={{ label: 'Back to shop', to: '/' }} />
    ) : (
      <p className="text-muted">Loading product…</p>
    )
  }

  const gallery = [product.imgCover, ...(product.images || [])].filter(Boolean)
  const category = categories.find((c) => c._id === (product.category?._id || product.category))
  const low = product.quantity > 0 && product.quantity <= 5

  return (
    <div>
      <Link to="/" className="text-sm font-semibold text-accent hover:underline">
        Back to shop
      </Link>
      <div className="mt-4 grid gap-8 md:grid-cols-2">
        <div>
          <ProductImage src={gallery[active]} alt={product.title} className="aspect-square w-full rounded-lg border border-line" />
          {gallery.length > 1 && (
            <ul className="mt-3 flex gap-2">
              {gallery.map((g, i) => (
                <li key={g + i}>
                  <button
                    onClick={() => setActive(i)}
                    aria-label={`Show photo ${i + 1}`}
                    aria-current={i === active}
                    className={`overflow-hidden rounded-md border-2 ${i === active ? 'border-ink' : 'border-transparent'}`}
                  >
                    <ProductImage src={g} alt="" className="size-16" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="flex flex-col gap-5">
          {category && <p className="text-sm font-semibold text-muted">{category.name}</p>}
          <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight">{product.title}</h1>
          <Price product={product} size="lg" />
          <p className="max-w-prose text-base leading-relaxed">{product.description}</p>
          <p className={`text-sm font-semibold ${low ? 'text-danger' : 'text-muted'}`}>
            {product.quantity <= 0 ? 'Out of stock' : low ? `Only ${product.quantity} left` : 'In stock'}
          </p>
          <AddToCart product={product} className="self-start px-8 py-3 text-base" />
        </div>
      </div>
    </div>
  )
}
