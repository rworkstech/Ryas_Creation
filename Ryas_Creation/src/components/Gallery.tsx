import React from 'react'
import '../css/Gallery.css'
import Carousel from '../components/Carousel'

type SectionName = 'memories' | 'projects' | 'uniforms' | 'gallery'
type SizeName = 'small' | 'medium' | 'large' | 'wide'
type ImageItem = { id: number; src: string; section: SectionName; size?: SizeName }

function Gallery(): React.JSX.Element {
  const images: ImageItem[] = [
    { id: 1, src: '/assets/sampleimg.jpg', section: 'memories', size: 'small' },
    { id: 2, src: '/assets/sampleimg.jpg', section: 'memories', size: 'small' },
    { id: 3, src: '/assets/sampleimg.jpg', section: 'memories', size: 'small' },
    { id: 4, src: '/assets/sampleimg.jpg', section: 'memories', size: 'small' },

    { id: 5, src: '/assets/sampleimg.jpg', section: 'projects', size: 'small' },
    { id: 6, src: '/assets/sampleimg.jpg', section: 'projects', size: 'small' },

    { id: 7, src: '/assets/sampleimg.jpg', section: 'uniforms', size: 'small' },
    { id: 8, src: '/assets/sampleimg.jpg', section: 'uniforms', size: 'small' },
  ]

  const handleImgError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    const t = e.currentTarget
    if (!t.dataset.fallback) {
      t.dataset.fallback = '1'
      t.src = '/assets/logosample.avif'
    }
  }

  

  return (
    <section className="Gallery">
      <div className="gallery-hero">
        <h2 className="gallery-title">Gallery</h2>
        <p className="gallery-subtitle">Capturing Unforgettable Moments</p>
      </div>

      <div className="sections">
        <div className="memories-section">
          <h3 className="section-title center">Memories</h3>
          <p className="section-subtitle center">Create lasting memories with our customized products.</p>
              <div className="memories-grid">
                <Carousel items={images.filter((i) => i.section === 'memories')} itemsPerPage={3} onImgError={handleImgError} />
              </div>
        </div>

        <div className="projects-section">
          <h3 className="section-title">Projects</h3>
          <p className="section-subtitle">Creative and unique designs.</p>
            <div className="projects-grid">
            <Carousel items={images.filter((i) => i.section === 'projects')} itemsPerPage={3} onImgError={handleImgError} />
            </div>

          <h3 className="section-title" style={{ marginTop: '2rem' }}>Uniforms</h3>
          <p className="section-subtitle">We create professional uniforms tailored for your business needs.</p>
          <div className="uniforms-grid">
            <Carousel items={images.filter((i) => i.section === 'uniforms')} itemsPerPage={3} onImgError={handleImgError} />
          </div>
        </div>
      </div>

      <div className="gallery-grid">
        <Carousel items={images.filter((i) => i.section === 'gallery')} itemsPerPage={3} onImgError={handleImgError} />
      </div>
    </section>
  )
}

export default Gallery