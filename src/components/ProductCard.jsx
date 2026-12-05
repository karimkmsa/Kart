import { Link } from 'react-router-dom'
import AddToCart from './AddToCart'
import Price from './Price'
import ProductImage from './ProductImage'

export default function ProductCard({ product }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-line bg-white transition-colors hover:border-ink">
      <Link to={`/product/${product._id}`} className="block">
        <ProductImage src={product.imgCover} alt={product.title} className="aspect-square w-full" />
        <h3 className="px-4 pt-4 text-base font-semibold leading-snug">{product.title}</h3>
      </Link>
      <div className="mt-auto flex flex-col gap-4 p-4 pt-3">
        <Price product={product} />
        <AddToCart product={product} />
      </div>
    </article>
  )
}
