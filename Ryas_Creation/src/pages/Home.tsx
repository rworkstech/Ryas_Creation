import React from 'react'
import Hero from '../components/Hero'
import FeaturedProducts from '../components/FeaturedProducts'
import Gallery from '../components/Gallery'

function Home(): React.JSX.Element {
  return (
    <main>
      <Hero />
      <FeaturedProducts />
      <Gallery variant="teaser" />
    </main>
  )
}

export default Home
