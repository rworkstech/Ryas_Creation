import React from 'react'
import ProductsGrid from '../components/ProductsGrid'
import { useCatalog } from '../catalog/catalogContext'

function Shop(): React.JSX.Element {
  const { products } = useCatalog()
  return (
    <main>
      <ProductsGrid products={products} />
    </main>
  )
}

export default Shop