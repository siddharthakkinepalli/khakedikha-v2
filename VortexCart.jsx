import React, { forwardRef } from 'react'

const VortexCart = forwardRef(function VortexCart({ count }, ref) {
  return (
    <div ref={ref} className="vortex-cart">
      <div className="vortex-ring vortex-ring--outer" />
      <div className="vortex-ring vortex-ring--inner" />
      <span className="vortex-icon">🌀</span>
      {count > 0 && <span className="cart-badge">{count}</span>}
    </div>
  )
})

export default VortexCart
