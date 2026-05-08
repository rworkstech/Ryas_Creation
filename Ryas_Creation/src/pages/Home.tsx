import React from 'react'
import Gallery from '../components/Gallery'
import Subscribe from '../components/Subscribe'

function Home(): React.JSX.Element {
  return (
    <main>
      <Gallery />
      <Subscribe />
    </main>
  )
}

export default Home