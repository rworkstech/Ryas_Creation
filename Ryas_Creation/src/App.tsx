import './css/App.css'
import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Header from './components/Header.tsx'
import Footer from './components/About.tsx'
import Home from './pages/Home'
import Shop from './pages/Shop'

function App(): React.JSX.Element {
  return (
    <div className="site-root">
      <Header />
      <Routes>
        <Route index path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
      </Routes>
      <Footer />
    </div>
  )
}

export default App
