import React, { useRef, useEffect } from 'react'
import { gsap } from 'gsap'
import { MENU_ITEMS } from './menuData'

function GlassCard({ item, index, vortexRef, onAddToCart }) {
  const cardRef = useRef(null)
  const btnRef = useRef(null)

  useEffect(() => {
    gsap.fromTo(
      cardRef.current,
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: 0.6, delay: index * 0.09, ease: 'power2.out' }
    )
  }, [index])

  const handleAddToCart = () => {
    const card = cardRef.current
    const vortex = vortexRef.current
    if (!card || !vortex) return

    const cardRect = card.getBoundingClientRect()
    const vortexRect = vortex.getBoundingClientRect()

    const clone = card.cloneNode(true)
    Object.assign(clone.style, {
      position: 'fixed',
      top: `${cardRect.top}px`,
      left: `${cardRect.left}px`,
      width: `${cardRect.width}px`,
      height: `${cardRect.height}px`,
      margin: '0',
      zIndex: '9999',
      pointerEvents: 'none',
      transformOrigin: 'center center',
    })
    document.body.appendChild(clone)

    gsap.to(clone, {
      x: vortexRect.left - cardRect.left + vortexRect.width / 2 - cardRect.width / 2,
      y: vortexRect.top - cardRect.top + vortexRect.height / 2 - cardRect.height / 2,
      scale: 0.08,
      opacity: 0,
      duration: 0.72,
      ease: 'power3.in',
      onComplete: () => {
        document.body.removeChild(clone)
        onAddToCart(item)
        gsap.fromTo(
          vortex,
          { scale: 1 },
          { scale: 1.45, duration: 0.14, yoyo: true, repeat: 1, ease: 'power2.out' }
        )
      },
    })

    gsap.to(btnRef.current, {
      scale: 0.85,
      duration: 0.08,
      yoyo: true,
      repeat: 1,
    })
  }

  return (
    <div ref={cardRef} className="glass-card menu-card" style={{ opacity: 0 }}>
      <div className="card-top">
        <span className="card-emoji">{item.emoji}</span>
        <span className="card-category">{item.category}</span>
      </div>
      <h3 className="card-name">{item.name}</h3>
      <p className="card-desc">{item.desc}</p>
      <div className="card-footer">
        <span className="card-price">₹{item.price}</span>
        <button ref={btnRef} className="add-btn" onClick={handleAddToCart}>
          Add +
        </button>
      </div>
    </div>
  )
}

export default function MenuSection({ vortexRef, onAddToCart }) {
  return (
    <section className="menu-section">
      <h2 className="section-title">The Kinetic Menu</h2>
      <div className="menu-stream">
        {MENU_ITEMS.map((item, i) => (
          <GlassCard
            key={item.id}
            item={item}
            index={i}
            vortexRef={vortexRef}
            onAddToCart={onAddToCart}
          />
        ))}
      </div>
    </section>
  )
}
