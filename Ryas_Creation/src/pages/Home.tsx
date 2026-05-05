import React from 'react'
import ProductsGrid from '../components/ProductsGrid'
import Subscribe from '../components/Subscribe'
import { products as initialProducts } from '../data/products'

function Home(): React.JSX.Element {
  return (
    <main>
      <ProductsGrid products={initialProducts} />
      <Subscribe />
    </main>
  )
}

export default Home