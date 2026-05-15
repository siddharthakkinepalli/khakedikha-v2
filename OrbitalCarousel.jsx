import React, { useRef, useState, useEffect, useMemo, useCallback } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Html, Sphere } from '@react-three/drei'
import { gsap } from 'gsap'
import { MENU_ITEMS } from './menuData'

/* ── data ──────────────────────────────────────────────────────── */

function getMenuData() {
  const el = document.getElementById('menu-data')
  if (el) { try { return JSON.parse(el.textContent) } catch (_) {} }
  return MENU_ITEMS
}

const ALL_ITEMS  = getMenuData()
const CATEGORIES = ['All', ...new Set(ALL_ITEMS.map(i => i.category))]

// Wider orbit so cards never crowd each other
const RADIUS = 8

/* ── CategorySphere ────────────────────────────────────────────── */

function CategorySphere({ label, position, isActive, onClick }) {
  const meshRef = useRef()

  useEffect(() => {
    if (!meshRef.current) return
    gsap.to(meshRef.current.material, {
      emissiveIntensity: isActive ? 1.8 : 0.3,
      duration: 0.45,
      ease: 'power2.out',
    })
  }, [isActive])

  useFrame(() => {
    if (meshRef.current?.material && isActive) {
      meshRef.current.material.emissiveIntensity =
        1.3 + Math.sin(Date.now() * 0.004) * 0.6
    }
  })

  return (
    <group position={position} onClick={onClick}>
      <Sphere ref={meshRef} args={[0.22, 32, 32]}>
        <meshStandardMaterial
          color={isActive ? '#00f3ff' : '#001a22'}
          emissive="#00f3ff"
          emissiveIntensity={isActive ? 1.5 : 0.3}
          transparent
          opacity={isActive ? 1 : 0.65}
        />
      </Sphere>
      <Html center position={[0, -0.46, 0]}>
        <span
          onClick={onClick}
          style={{
            color: isActive ? '#00f3ff' : 'rgba(255,255,255,0.38)',
            fontSize: '0.52rem',
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
            fontFamily: 'Montserrat, sans-serif',
            textShadow: isActive ? '0 0 10px #00f3ff' : 'none',
            cursor: 'pointer',
            userSelect: 'none',
          }}
        >
          {label}
        </span>
      </Html>
    </group>
  )
}

function CategoryRow({ activeCategory, onCategoryChange }) {
  const spacing = 2.0
  const totalW  = (CATEGORIES.length - 1) * spacing
  return (
    <group position={[0, 5.5, -2]}>
      {CATEGORIES.map((cat, i) => (
        <CategorySphere
          key={cat}
          label={cat}
          position={[-totalW / 2 + i * spacing, 0, 0]}
          isActive={cat === activeCategory}
          onClick={() => onCategoryChange(cat)}
        />
      ))}
    </group>
  )
}

/* ── CarouselScene ─────────────────────────────────────────────── */

function CarouselScene({ items, rotationRef, velocityRef, onFocusChange, onAddToCart }) {
  const groupRefs  = useRef([])
  const cardRefs   = useRef([])
  const lastId     = useRef(null)
  const isSnapping = useRef(false)

  useFrame(({ camera }, delta) => {
    const n = items.length
    if (!n) return

    // ── inertia physics ─────────────────────────────────────────
    if (!isSnapping.current) {
      rotationRef.current += velocityRef.current * delta
      velocityRef.current *= Math.pow(0.97, 60 * delta)

      if (Math.abs(velocityRef.current) < 0.004) {
        velocityRef.current  = 0
        isSnapping.current   = true
        const step   = (Math.PI * 2) / n
        const target = -Math.round(-rotationRef.current / step) * step
        gsap.to(rotationRef, {
          current: target,
          duration: 0.55,
          ease: 'power2.out',
          overwrite: true,
          onComplete: () => { isSnapping.current = false },
        })
      }
    }

    // ── orbital positioning ──────────────────────────────────────
    let frontIdx = 0
    let maxZ     = -Infinity

    for (let i = 0; i < n; i++) {
      const grp = groupRefs.current[i]
      if (!grp) continue

      const angle = (i / n) * Math.PI * 2 + rotationRef.current
      const x     = Math.sin(angle) * RADIUS
      const z     = Math.cos(angle) * RADIUS

      grp.position.set(x, 0, z)
      grp.lookAt(camera.position)  // each card tilts to face the viewer

      // proximity: z/RADIUS goes from -1 (back) to +1 (front)
      const proximity = (z / RADIUS + 1) / 2  // 0 → 1

      grp.scale.setScalar(0.7 + proximity * 0.5)  // 0.7 (back) → 1.2 (front)

      const card = cardRefs.current[i]
      if (card) {
        card.style.opacity              = (0.1 + proximity * 0.9).toFixed(2)
        const blurPx                    = ((1 - proximity) * 15).toFixed(1)
        card.style.backdropFilter       = `blur(${blurPx}px)`
        card.style.webkitBackdropFilter = `blur(${blurPx}px)`
        card.style.borderColor          = proximity > 0.85
          ? `rgba(0,243,255,${(proximity * 0.9).toFixed(2)})`
          : 'rgba(255,255,255,0.08)'

        // FIX: depth-sort HTML elements by z so front card is never clipped by back card
        const wrapper = card.parentElement
        if (wrapper) wrapper.style.zIndex = String(Math.round(z * 10 + 200))
      }

      if (z > maxZ) { maxZ = z; frontIdx = i }
    }

    const focId = items[frontIdx]?.id
    if (focId !== lastId.current) {
      lastId.current = focId
      onFocusChange(items[frontIdx])
    }
  })

  return (
    <>
      {items.map((item, i) => (
        <group key={item.id} ref={(el) => { groupRefs.current[i] = el }}>
          {/*
            FIX: scale={0.2} on Html means the 800px card renders at full
            resolution in the DOM, then is scaled to ~160px in 3D space.
            Text stays crisp because the browser rasterises at 800px.
          */}
          <Html transform={true} scale={0.2} occlude={true}>
            <div
              ref={(el) => { cardRefs.current[i] = el }}
              className="card-viewport"
            >
              <div className="cv-top">
                <span className="cv-emoji">{item.emoji}</span>
                <span className="cv-category">{item.category}</span>
              </div>
              <h2 className="cv-title">{item.name}</h2>
              <p className="cv-desc">{item.desc}</p>
              <button
                className="vortex-button"
                onClick={() => onAddToCart(item)}
              >
                Add to Vortex
              </button>
            </div>
          </Html>
        </group>
      ))}
    </>
  )
}

/* ── HolographicPanel ──────────────────────────────────────────── */

function HolographicPanel({ item, vortexRef, onAddToCart }) {
  const panelRef = useRef()
  const prevId   = useRef(null)

  useEffect(() => {
    if (!panelRef.current || !item || item.id === prevId.current) return
    prevId.current = item.id
    gsap.fromTo(
      panelRef.current,
      { opacity: 0, x: 28 },
      { opacity: 1, x: 0, duration: 0.35, ease: 'power2.out' },
    )
  }, [item])

  const handleAdd = useCallback(() => {
    const panel  = panelRef.current
    const vortex = vortexRef?.current
    if (!panel || !vortex) { onAddToCart(item); return }

    const pr    = panel.getBoundingClientRect()
    const vr    = vortex.getBoundingClientRect()
    const clone = panel.cloneNode(true)
    Object.assign(clone.style, {
      position: 'fixed',
      top: `${pr.top}px`, left: `${pr.left}px`,
      width: `${pr.width}px`, height: `${pr.height}px`,
      margin: 0, zIndex: 9999, pointerEvents: 'none',
    })
    document.body.appendChild(clone)

    gsap.to(clone, {
      x: vr.left - pr.left + vr.width / 2 - pr.width / 2,
      y: vr.top  - pr.top  + vr.height / 2 - pr.height / 2,
      scale: 0.07, opacity: 0, duration: 0.72, ease: 'power3.in',
      onComplete: () => {
        document.body.removeChild(clone)
        onAddToCart(item)
        gsap.fromTo(vortex, { scale: 1 }, { scale: 1.45, duration: 0.14, yoyo: true, repeat: 1 })
      },
    })
  }, [item, vortexRef, onAddToCart])

  if (!item) return null

  return (
    <div ref={panelRef} className="holo-panel">
      <div className="holo-scan-line" />
      <div className="holo-corner holo-corner--tl" />
      <div className="holo-corner holo-corner--tr" />
      <div className="holo-emoji">{item.emoji}</div>
      <div className="holo-category">{item.category}</div>
      <h2 className="holo-name">{item.name}</h2>
      <p className="holo-desc">{item.desc}</p>
      <div className="holo-price">₹{item.price}</div>
      <button className="holo-btn" onClick={handleAdd}>Add to Cart +</button>
    </div>
  )
}

/* ── Main export ───────────────────────────────────────────────── */

export default function OrbitalCarousel({ vortexRef, onAddToCart }) {
  const [activeCategory, setActiveCategory] = useState('All')
  const [focusedItem,    setFocusedItem]    = useState(null)
  const containerRef = useRef()
  const rotationRef  = useRef(0)
  const velocityRef  = useRef(0)

  const items = useMemo(
    () => activeCategory === 'All'
      ? ALL_ITEMS
      : ALL_ITEMS.filter(i => i.category === activeCategory),
    [activeCategory],
  )

  useEffect(() => { if (items.length) setFocusedItem(items[0]) }, [items])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const onWheel = (e) => {
      e.preventDefault()
      velocityRef.current += e.deltaY * 0.008
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const handleCategoryChange = useCallback((cat) => {
    setActiveCategory(cat)
    gsap.killTweensOf(rotationRef)
    rotationRef.current = 0
    velocityRef.current = 0
  }, [])

  return (
    <div id="canvas-container" ref={containerRef}>
      <img src="/khakedikha_logo.jpg" alt="" className="center-core-logo" />

      {/* FIX: camera pulled back to [0,0,15] with fov 45 for depth */}
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 15], fov: 45 }}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.25} />
        <pointLight position={[5, 5, 5]}   color="#00f3ff" intensity={1.2} />
        <pointLight position={[-5, -4, 3]} color="#d4af37" intensity={0.7} />
        <pointLight position={[0, -8, 2]}  color="#6600ff" intensity={0.4} />

        <CategoryRow
          activeCategory={activeCategory}
          onCategoryChange={handleCategoryChange}
        />

        <CarouselScene
          key={activeCategory}
          items={items}
          rotationRef={rotationRef}
          velocityRef={velocityRef}
          onFocusChange={setFocusedItem}
          onAddToCart={onAddToCart}
        />
      </Canvas>

      <HolographicPanel
        item={focusedItem}
        vortexRef={vortexRef}
        onAddToCart={onAddToCart}
      />
    </div>
  )
}
