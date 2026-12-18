import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'
import BagProvider from './cart/BagProvider.tsx'
import CatalogProvider from './catalog/CatalogProvider.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <CatalogProvider>
        <BagProvider>
          <App />
        </BagProvider>
      </CatalogProvider>
    </BrowserRouter>
  </StrictMode>
)
