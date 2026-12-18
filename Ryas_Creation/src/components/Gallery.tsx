import React from 'react'
import { Link } from 'react-router-dom'
import { BiRightArrowAlt } from 'react-icons/bi'
import { PATHS } from '../site'
import '../css/Gallery.css'
import Carousel from '../components/Carousel'

type SectionName = 'memories' | 'projects' | 'uniforms' | 'gallery'
type ImageItem = {
  id: number
  src: string
  section: SectionName
  alt: string
  /** 'contain' for transparent cut-out PNGs so they aren't cropped */
  fit?: 'cover' | 'contain'
}

const IMG = '/assets/site'

const images: ImageItem[] = [
  { id: 1, section: 'memories', src: `${IMG}/memories-1.jpg`, alt: 'Custom team jerseys with names and numbers' },
  { id: 2, section: 'memories', src: `${IMG}/memories-2.jpg`, alt: 'Polo shirts with a custom bakery logo' },
  { id: 3, section: 'memories', src: `${IMG}/memories-3.jpg`, alt: 'Personalized photo tumblers' },
  { id: 4, section: 'memories', src: `${IMG}/memories-4.jpg`, alt: 'Custom printed notebooks' },
  { id: 5, section: 'memories', src: `${IMG}/memories-5.jpg`, alt: 'Matching Mazatlán México 2022 trip shirts' },

  { id: 6, section: 'projects', src: `${IMG}/projects-1.jpg`, alt: 'Custom birthday shirt and matching sneakers' },
  { id: 7, section: 'projects', src: `${IMG}/cutout-1.png`, alt: 'Personalized holiday sweatshirt with names on the sleeve', fit: 'contain' },
  { id: 8, section: 'projects', src: `${IMG}/cutout-3.png`, alt: 'Custom México themed shirts', fit: 'contain' },

  { id: 9, section: 'uniforms', src: `${IMG}/uniforms-1.jpg`, alt: 'Custom printed uniform t-shirts for a business' },
  { id: 10, section: 'uniforms', src: `${IMG}/memories-2.jpg`, alt: 'Branded polo shirts for a business' },

  { id: 11, section: 'gallery', src: `${IMG}/gallery-2.jpg`, alt: 'Spider-Man themed custom tumbler' },
  { id: 12, section: 'gallery', src: `${IMG}/about-1.jpg`, alt: 'Matching Girls Trip 2022 shirts' },
  { id: 13, section: 'gallery', src: `${IMG}/gallery-5.jpg`, alt: 'Decorated graduation cap' },
  { id: 14, section: 'gallery', src: `${IMG}/gallery-1.jpg`, alt: 'My first Valentine’s Day baby onesie' },
  { id: 15, section: 'gallery', src: `${IMG}/gallery-4.jpg`, alt: 'Minnie Mouse themed custom tumbler' },
  { id: 16, section: 'gallery', src: `${IMG}/gallery-6.jpg`, alt: 'Custom printed keychains' },
  { id: 17, section: 'gallery', src: `${IMG}/gallery-3.jpg`, alt: 'Custom 50th birthday shirt with gold lettering' },
  { id: 18, section: 'gallery', src: `${IMG}/gallery-7.jpg`, alt: 'Custom printed event invitations' },
]

const bySection = (s: SectionName) => images.filter((i) => i.section === s)

/**
 * full   – Memories / Projects / Uniforms carousels plus the photo grid (About page)
 * teaser – photo grid only, with a link to the About page (Home page)
 */
function Gallery({ variant = 'full' }: { variant?: 'full' | 'teaser' }): React.JSX.Element {
  const handleImgError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    const t = e.currentTarget
    if (!t.dataset.fallback) {
      t.dataset.fallback = '1'
      t.src = `${IMG}/logo-trim.png`
    }
  }

  const masonry = (
    <div className="masonry">
      {bySection('gallery').map((img) => (
        <figure className="masonry-item" key={img.id}>
          <img src={img.src} alt={img.alt} loading="lazy" onError={handleImgError} />
        </figure>
      ))}
    </div>
  )

  return (
    <section className="Gallery">
      <div className="container">
        <div className="gallery-hero">
          <p className="eyebrow">Our work</p>
          <h2 className="page-title">Gallery</h2>
          <p className="page-subtitle">Capturing unforgettable moments</p>
        </div>

        {variant === 'teaser' ? (
          <div className="gallery-block">
            {masonry}
            <div className="gallery-more">
              <Link to={PATHS.about} className="btn btn-outline">
                See more of our work <BiRightArrowAlt size={20} aria-hidden="true" />
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="gallery-block">
              <div className="block-head">
                <h3 className="section-title">Memories</h3>
                <p className="section-subtitle">Create lasting memories with our customized products.</p>
              </div>
              <Carousel items={bySection('memories')} itemsPerPage={3} onImgError={handleImgError} />
            </div>

            <div className="gallery-columns">
              <div className="gallery-block">
                <div className="block-head">
                  <h3 className="section-title">Projects</h3>
                  <p className="section-subtitle">Creative and unique designs.</p>
                </div>
                <Carousel items={bySection('projects')} itemsPerPage={1} onImgError={handleImgError} />
              </div>

              <div className="gallery-block">
                <div className="block-head">
                  <h3 className="section-title">Uniforms</h3>
                  <p className="section-subtitle">Professional uniforms tailored for your business needs.</p>
                </div>
                <Carousel items={bySection('uniforms')} itemsPerPage={1} onImgError={handleImgError} />
              </div>
            </div>

            <div className="gallery-block">
              <div className="block-head center">
                <h3 className="section-title">More of our creations</h3>
                <p className="section-subtitle">Tumblers, keychains, invitations, graduation caps and more.</p>
              </div>
              {masonry}
            </div>
          </>
        )}
      </div>
    </section>
  )
}

export default Gallery
