import React from 'react'
import Hero from '../components/Hero'
import Gallery from '../components/Gallery'
import Subscribe from '../components/Subscribe'

function Home(): React.JSX.Element {
  return (
    <main>
      <Hero />
      <Gallery />
      <Subscribe />
    </main>
  )
}

export default Home
