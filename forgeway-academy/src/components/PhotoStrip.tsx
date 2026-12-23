import { Link } from 'react-router-dom'
import type { GalleryItem } from '../data/gallery'
import { photo } from '../data/gallery'

export function PhotoStrip({ items, title, more }: { items: GalleryItem[]; title?: string; more?: { to: string; label: string } }) {
  return (
    <section className="section photo-feature">
      {title ? (
        <div className="photo-feature-head">
          <h2>{title}</h2>
          {more ? <Link to={more.to}>{more.label}</Link> : null}
        </div>
      ) : null}
      <div className="gallery-grid compact">
        {items.map((item) => (
          <figure key={item.file}>
            <img src={photo(item)} alt={item.alt} width={1152} height={864} loading="lazy" />
          </figure>
        ))}
      </div>
    </section>
  )
}

export function PageBanner({ src, alt }: { src: string; alt: string }) {
  return <img className="page-banner" src={src} alt={alt} width={1152} height={864} loading="lazy" />
}
