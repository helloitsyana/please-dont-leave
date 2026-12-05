import { useRef, useState } from 'react'
import { motion } from 'motion/react'

const SCARE = 100 // how close the cursor may come to the button's center, px
const JUMP = 140 // how far the button jumps away, px

export default function App() {
  const [left, setLeft] = useState(false)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const buttonRef = useRef(null) // the button: where it is now
  const homeRef = useRef(null) // its wrapper never moves: where the button started

  // On every mouse move: if the cursor is too close, jump away from it.
  function runAway(e) {
    if (e.pointerType !== 'mouse' || !buttonRef.current) return

    const box = buttonRef.current.getBoundingClientRect()
    const cx = box.left + box.width / 2 // button center on screen
    const cy = box.top + box.height / 2
    const dx = cx - e.clientX // arrow from the cursor to the button
    const dy = cy - e.clientY
    const distance = Math.hypot(dx, dy)
    if (distance > SCARE) return

    // Where to land on screen: along the arrow, JUMP pixels further.
    const ux = dx / (distance || 1)
    const uy = dy / (distance || 1)
    const land = (center, dir, size, screen) => {
      const margin = size / 2 + 16
      let next = center + dir * JUMP
      if (next < margin || next > screen - margin) next = center - dir * JUMP // no room: jump the other way
      return Math.min(Math.max(next, margin), screen - margin) // still no room: stay by the edge
    }
    const nx = land(cx, ux, box.width, window.innerWidth)
    const ny = land(cy, uy, box.height, window.innerHeight)

    // The offset is measured from the button's starting place.
    const home = homeRef.current.getBoundingClientRect()
    setOffset({
      x: nx - (home.left + home.width / 2),
      y: ny - (home.top + home.height / 2),
    })
  }

  return (
    <main onPointerMove={runAway}>
      {left ? (
        <p>You've unsubscribed. We'll miss you.</p>
      ) : (
        <div>
          <h1>Are you sure you want to leave?</h1>
          <button>Stay</button>
          <span ref={homeRef} className="home">
            <motion.button
              ref={buttonRef}
              onClick={() => setLeft(true)}
              animate={offset}
              transition={{ type: 'spring', stiffness: 350, damping: 8 }} // low damping = jelly wobble
            >
              Unsubscribe
            </motion.button>
          </span>
        </div>
      )}
    </main>
  )
}
