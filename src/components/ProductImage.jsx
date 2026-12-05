import { useState } from 'react'
import { imgUrl } from '../lib/api'

export default function ProductImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false)
  const url = imgUrl(src)
  if (!url || failed) {
    return (
      <div className={`flex items-center justify-center bg-canvas text-sm text-muted ${className}`} role="img" aria-label={alt}>
        No photo
      </div>
    )
  }
  return <img src={url} alt={alt} loading="lazy" onError={() => setFailed(true)} className={`object-cover ${className}`} />
}
