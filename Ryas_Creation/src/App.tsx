import './App.css'
import React from 'react'
import Header from './components/Header.tsx'
import Hero from './components/Hero.tsx'
import ProductsGrid from './components/ProductsGrid.tsx'
import Subscribe from './components/Subscribe.tsx'
import Footer from './components/About.tsx'
import VideoBackground from './components/VideoBackground.tsx'
import { products as initialProducts } from './data/products'

function App(): React.JSX.Element {
  return (
    <>
      <VideoBackground src="/src/assets/bg.mp4" />
      <div style={{ backgroundColor: 'transparent' }} className="site-root">
      <Header />
      <main>
        <Hero />
        <ProductsGrid products={initialProducts} />
        <Subscribe />
      </main>
      <Footer />
      </div>
    </>
  )
}

export default App