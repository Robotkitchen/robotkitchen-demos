import { useState } from 'react'
import { GALLERY_GROUPS, photo } from '../data/gallery'
import { useStore } from '../store'

const TEXT = {
  en: { tag: 'Sample photos', title: 'Campus photo gallery', lead: 'Original photos of fictional Forgeway students, instructors, graduations, and campus events.', all: 'All', count: 'photos' },
  zh: { tag: '範例照片', title: '校園照片集', lead: '原創照片，呈現虛構的 Forgeway 學生、講師、畢業典禮與校園活動。', all: '全部', count: '張照片' },
  es: { tag: 'Fotos de ejemplo', title: 'Galería de fotos del campus', lead: 'Fotos originales de estudiantes, instructores, graduaciones y eventos ficticios de Forgeway.', all: 'Todas', count: 'fotos' },
}

export function GalleryPage() {
  const { state } = useStore()
  const lang = state.lang
  const tx = TEXT[lang]
  const [group, setGroup] = useState('all')
  const groups = group === 'all' ? GALLERY_GROUPS : GALLERY_GROUPS.filter((g) => g.id === group)
  const total = groups.reduce((n, g) => n + g.items.length, 0)
  return (
    <div className="page">
      <span className="tag">{tx.tag}</span>
      <h1>{tx.title}</h1>
      <p className="lead">{tx.lead}</p>
      <div className="actions gallery-filters">
        <button type="button" className={group === 'all' ? 'btn' : 'btn-ghost'} onClick={() => setGroup('all')}>{tx.all}</button>
        {GALLERY_GROUPS.map((g) => (
          <button key={g.id} type="button" className={group === g.id ? 'btn' : 'btn-ghost'} onClick={() => setGroup(g.id)}>{g.title[lang]}</button>
        ))}
      </div>
      <p className="muted">{total} {tx.count}</p>
      {groups.map((g) => (
        <section className="section" key={g.id}>
          <h2>{g.title[lang]}</h2>
          <div className="gallery-grid">
            {g.items.map((item) => (
              <figure key={item.file}>
                <img src={photo(item)} alt={item.alt} width={1152} height={864} loading="lazy" />
                <figcaption>{item.alt}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
