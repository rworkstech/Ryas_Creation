import './App.css'
import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Header from './components/Header.tsx'
import Footer from './components/About.tsx'
import VideoBackground from './components/VideoBackground.tsx'
import Home from './pages/Home'

function App(): React.JSX.Element {
  return (
    <>
      <VideoBackground src="/src/assets/bg.mp4" />
      <div style={{ backgroundColor: 'transparent' }} className="site-root">
        <Header />
        <Routes>
          <Route index path="/" element={<Home />} />
        </Routes>
        <Footer />
      </div>
    </>
  )
}

export default App