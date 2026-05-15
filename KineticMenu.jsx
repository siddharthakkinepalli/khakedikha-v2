import React from 'react'
import { Canvas } from '@react-three/fiber'
import { Float, MeshDistortMaterial, Sphere } from '@react-three/drei'

function AtmosphereSphere({ position, scale, color, speed, distort, opacity = 0.7 }) {
  return (
    <Float speed={speed} rotationIntensity={0.4} floatIntensity={1.2}>
      <Sphere args={[1, 64, 64]} scale={scale} position={position}>
        <MeshDistortMaterial
          color={color}
          speed={1.5}
          distort={distort}
          transparent
          opacity={opacity}
        />
      </Sphere>
    </Float>
  )
}

export default function KineticMenu() {
  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0 }}>
      <Canvas camera={{ position: [0, 0, 5], fov: 60 }}>
        <ambientLight intensity={0.2} />
        <pointLight position={[8, 8, 4]} color="#00f3ff" intensity={0.8} />
        <pointLight position={[-8, -4, -2]} color="#d4af37" intensity={0.5} />
        <pointLight position={[0, -8, 6]} color="#6600ff" intensity={0.3} />

        <AtmosphereSphere position={[-4, 2.5, -8]}  scale={3.5} color="#070715" speed={1.2} distort={0.45} />
        <AtmosphereSphere position={[5, -2, -10]}   scale={4.5} color="#050510" speed={0.9} distort={0.35} />
        <AtmosphereSphere position={[1, 5, -12]}    scale={3.0} color="#0a0805" speed={1.5} distort={0.55} opacity={0.6} />
        <AtmosphereSphere position={[-5, -4, -6]}   scale={2.5} color="#050a0a" speed={1.8} distort={0.30} opacity={0.5} />
        <AtmosphereSphere position={[3, 1, -14]}    scale={5.0} color="#030308" speed={0.7} distort={0.25} opacity={0.8} />
      </Canvas>
    </div>
  )
}
