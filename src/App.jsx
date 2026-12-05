import { useRef, useState } from 'react'
import { motion } from 'motion/react'

const SCARE = 100 // how close the cursor may come to the button's center, px
const JUMP = 140 // how far the button jumps away, px
const WORRY = 220 // the character starts to worry when the cursor is this close to the button

const titles = {
  asking: 'Are you sure you want to leave?',
  stayed: 'Yay, you stayed!',
  left: "We'll miss you",
}

// The character's face. `look` is where the pupils point, -1..1 on each axis.
function Face({ mood, look }) {
  const pupil = mood === 'scared' ? 1.3 : 1 // scared pupils get bigger
  const px = look.x * 9
  const py = look.y * 7
  const eyeY = mood === 'sad' ? 62 : 55

  return (
    <svg className="face" viewBox="0 0 220 140" aria-hidden="true">
      {/* eyes: white circles, pupils follow the cursor */}
      {[60, 160].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={eyeY} r="34" fill="#fff" />
          {/* size as an attribute and scale, not CSS `r`: Safari ignores `r` in CSS */}
          <motion.circle
            cx={cx}
            cy={eyeY}
            r="12"
            fill="#111"
            initial={false}
            animate={{ x: px, y: py, scale: pupil }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          />
          {/* sad eyelids */}
          {mood === 'sad' && <rect x={cx - 36} y={eyeY - 36} width="72" height="30" style={{ fill: 'var(--body)' }} />}
        </g>
      ))}

      {/* mouth changes with the mood */}
      {mood === 'calm' && <path d="M88 108 Q110 124 132 108" stroke="#111" strokeWidth="7" fill="none" strokeLinecap="round" />}
      {mood === 'scared' && <ellipse cx="110" cy="114" rx="10" ry="13" fill="#111" />}
      {mood === 'happy' && <path d="M78 100 Q110 140 142 100 Z" fill="#111" />}
      {mood === 'sad' && <path d="M90 122 Q110 106 130 122" stroke="#111" strokeWidth="7" fill="none" strokeLinecap="round" />}
    </svg>
  )
}

export default function App() {
  const [status, setStatus] = useState('asking') // asking → stayed or left
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [look, setLook] = useState({ x: 0, y: 0 })
  const [worried, setWorried] = useState(false)
  const buttonRef = useRef(null) // the button: where it is now
  const homeRef = useRef(null) // its wrapper never moves: where the button started
  const faceRef = useRef(null)

  function onMove(e) {
    if (e.pointerType !== 'mouse') return
    watch(e)
    runAway(e)
  }

  // The pupils point at the cursor.
  function watch(e) {
    const face = faceRef.current.getBoundingClientRect()
    const dx = e.clientX - (face.left + face.width / 2)
    const dy = e.clientY - (face.top + face.height / 2)
    const distance = Math.hypot(dx, dy) || 1
    const reach = Math.min(1, distance / 300) // closer than 300px: pupils move less
    setLook({ x: (dx / distance) * reach, y: (dy / distance) * reach })
  }

  // If the cursor is too close to Unsubscribe, jump away from it.
  function runAway(e) {
    if (!buttonRef.current) {
      setWorried(false)
      return
    }
    const box = buttonRef.current.getBoundingClientRect()
    const cx = box.left + box.width / 2 // button center on screen
    const cy = box.top + box.height / 2
    const dx = cx - e.clientX // arrow from the cursor to the button
    const dy = cy - e.clientY
    const distance = Math.hypot(dx, dy)
    setWorried(distance < WORRY)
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

  function startOver() {
    setStatus('asking')
    setOffset({ x: 0, y: 0 })
  }

  const mood =
    status === 'stayed' ? 'happy' : status === 'left' ? 'sad' : worried ? 'scared' : 'calm'

  return (
    <main onPointerMove={onMove}>

      <section className="body">
        <div ref={faceRef}>
          <Face mood={mood} look={look} />
        </div>

        <h1 aria-live="polite">{titles[status]}</h1>

        <div className="actions">
          {status === 'asking' ? (
            <>
              <button className="btn primary" onClick={() => setStatus('stayed')}>
                Stay
              </button>
              <span ref={homeRef} className="home">
                <motion.button
                  ref={buttonRef}
                  className="btn"
                  onClick={() => setStatus('left')}
                  animate={offset}
                  transition={{ type: 'spring', stiffness: 350, damping: 8 }} // low damping = jelly wobble
                >
                  Unsubscribe
                </motion.button>
              </span>
            </>
          ) : (
            <button className="btn primary" onClick={startOver}>
              {status === 'left' ? 'Come back' : 'Ask me again'}
            </button>
          )}
        </div>
      </section>
    </main>
  )
}
