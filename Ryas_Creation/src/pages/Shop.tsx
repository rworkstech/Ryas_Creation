import React from 'react'
import ProductsGrid from '../components/ProductsGrid'
import { products as initialProducts } from '../data/products'

function Shop(): React.JSX.Element {
  return (
    <main>
      <ProductsGrid products={initialProducts} />
    </main>
  )
}

export default Shop