import React from "react"

type ImageItem = {
  id: string | number
  src: string
}

function Carousel({
  items,
  itemsPerPage = 3,
  onImgError,
}: {
  items: ImageItem[]
  itemsPerPage?: number
  onImgError?: (e: React.SyntheticEvent<HTMLImageElement, Event>) => void
}): React.JSX.Element {
  const handleImgError = onImgError ?? (() => {})

  const [visible, setVisible] = React.useState(itemsPerPage)
  React.useEffect(() => {
    function onResize() {
      const w = window.innerWidth
      if (w < 720) setVisible(1)
      else if (w < 1000) setVisible(2)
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

  const prev = () => setPage((p) => Math.max(0, p - 1))
  const next = () => setPage((p) => Math.min(pageCount - 1, p + 1))

  return (
    <div className="carousel">
      <button className="carousel-btn prev" onClick={prev} aria-label="Previous" disabled={page === 0}>
        ‹
      </button>
      <div className="carousel-viewport">
        <div className="carousel-track" style={{ transform: `translateX(-${safePage * 100}%)` }}>
          {pages.map((pg, pi) => (
            <div className="carousel-page" key={pi}>
              {pg.map((it) => (
                <div className="carousel-item" key={it.id}>
                  <img src={it.src} onError={handleImgError} alt={`img-${it.id}`} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <button className="carousel-btn next" onClick={next} aria-label="Next" disabled={page === pageCount - 1}>
        ›
      </button>
    </div>
  )
}

export default Carousel