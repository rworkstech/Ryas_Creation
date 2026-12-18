import React from "react"
import { BiChevronLeft, BiChevronRight } from 'react-icons/bi'

type ImageItem = {
  id: string | number
  src: string
  alt?: string
  fit?: 'cover' | 'contain'
}

function Carousel({
  items,
  itemsPerPage = 3,
  onImgError,
}: {
  items: ImageItem[]
  itemsPerPage?: number
  onImgError?: (e: React.SyntheticEvent<HTMLImageElement, Event>) => void
}): React.JSX.Element | null {
  const handleImgError = onImgError ?? (() => {})

  const [visible, setVisible] = React.useState(itemsPerPage)
  React.useEffect(() => {
    function onResize() {
      const w = window.innerWidth
      if (w < 720) setVisible(1)
      else if (w < 1000) setVisible(Math.min(2, itemsPerPage))
      else setVisible(itemsPerPage)
    }
    onResize()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [itemsPerPage])

  const pages: ImageItem[][] = []
  for (let i = 0; i < items.length; i += visible) pages.push(items.slice(i, i + visible))
  const pageCount = Math.max(1, pages.length)

  const [page, setPage] = React.useState(0)
  const safePage = Math.min(page, pageCount - 1)

  if (items.length === 0) return null

  const prev = () => setPage(Math.max(0, safePage - 1))
  const next = () => setPage(Math.min(pageCount - 1, safePage + 1))
  const hasControls = pageCount > 1

  return (
    <div className="carousel">
      <div className="carousel-viewport">
        <div className="carousel-track" style={{ transform: `translateX(-${safePage * 100}%)` }}>
          {pages.map((pg, pi) => (
            <div className="carousel-page" key={pi} aria-hidden={pi !== safePage}>
              {pg.map((it) => (
                <div className={`carousel-item${it.fit === 'contain' ? ' is-contain' : ''}`} key={it.id}>
                  <img src={it.src} onError={handleImgError} alt={it.alt ?? `Gallery image ${it.id}`} loading="lazy" />
                </div>
              ))}
              {/* keep items the same width on a partly-filled last page */}
              {Array.from({ length: visible - pg.length }, (_, k) => (
                <div className="carousel-item is-empty" key={`empty-${k}`} />
              ))}
            </div>
          ))}
        </div>
      </div>

      {hasControls && (
        <div className="carousel-controls">
          <button className="carousel-btn" onClick={prev} aria-label="Previous" disabled={safePage === 0}>
            <BiChevronLeft size={22} />
          </button>
          <div className="carousel-dots">
            {pages.map((_, i) => (
              <button
                key={i}
                className={`carousel-dot${i === safePage ? ' active' : ''}`}
                aria-label={`Go to page ${i + 1}`}
                onClick={() => setPage(i)}
              />
            ))}
          </div>
          <button className="carousel-btn" onClick={next} aria-label="Next" disabled={safePage === pageCount - 1}>
            <BiChevronRight size={22} />
          </button>
        </div>
      )}
    </div>
  )
}

export default Carousel
