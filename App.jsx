import React, { useRef, useState } from 'react'
import KineticMenu from './KineticMenu.jsx'
import OrbitalCarousel from './OrbitalCarousel'
import VortexCart from './VortexCart'

export default function App() {
  const vortexRef = useRef(null)
  const [cartCount, setCartCount] = useState(0)
  const [showMenu,  setShowMenu]  = useState(false)

  const handleAddToCart = () => setCartCount((c) => c + 1)

  return (
    <div className="app-root">
      {/* atmosphere always visible as background */}
      <KineticMenu />

      {!showMenu ? (
        <div className="content-layer">
          <section className="hero-section">
            <img src="/khakedikha_logo.jpg" alt="Kha Ke Dikha" className="hero-logo" />
            <p className="hero-subtitle">A Gourmet Experience Beyond Dimensions</p>
            <button className="hero-scroll-hint" onClick={() => setShowMenu(true)}>
              ↓ Explore the Menu
            </button>
          </section>
        </div>
      ) : (
        <OrbitalCarousel vortexRef={vortexRef} onAddToCart={handleAddToCart} />
      )}

      <VortexCart ref={vortexRef} count={cartCount} />
    </div>
  )
}
