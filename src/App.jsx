import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'

const SCARE = 100 // how close the cursor may come to the button's center, px
const JUMP = 140 // shortest jump, px
const WORRY = 150 // the character starts to worry when the cursor is this close to the button
const GIVE_UP = 5 // after this many escapes the button gives up and can be clicked
const COOLDOWN = 400 // ms after a jump when it can't jump again: the mouse fires many moves while the button is still flying


const titles = {
  asking: 'Are you sure you want to leave?',
  gaveUp: '…Fine.', // the button has given up
  stayed: 'Yay, you stayed!',
  left: "We'll miss you",
}

// Eyebrows for each mood: [left brow, right brow] as SVG paths.
const brows = {
  calm: ['M34 14 Q60 6 86 14', 'M134 14 Q160 6 186 14'],
  scared: ['M34 6 Q60 -6 86 2', 'M134 2 Q160 -6 186 6'],
  happy: ['M34 10 Q60 -2 86 10', 'M134 10 Q160 -2 186 10'],
  glad: ['M34 16 Q60 12 86 16', 'M134 6 Q160 -8 186 2'], // sly: one brow up, one down
  sad: ['M34 22 Q60 18 86 8', 'M134 8 Q160 18 186 22'],
  sulk: ['M34 22 Q60 18 86 8', 'M134 8 Q160 18 186 22'],
}

// Blinks every 3–5 seconds.
function useBlink() {
  const [closed, setClosed] = useState(false)
  useEffect(() => {
    let timer
    const next = () => {
      timer = setTimeout(() => {
        setClosed(true)
        timer = setTimeout(() => {
          setClosed(false)
          next()
        }, 130)
      }, 3000 + Math.random() * 2000)
    }
    next()
    return () => clearTimeout(timer)
  }, [])
  return closed
}

// Each mood moves the whole face a little: tremble when scared, hop when happy.
const faceMotion = {
  calm: { x: 0, y: 0 },
  scared: { x: [0, -1.2, 1.2, -1, 1, 0], y: 0, transition: { duration: 0.6, repeat: Infinity } }, // a gentle shiver
  glad: { x: 0, y: 0 },
  happy: { x: 0, y: [0, -26, 0, -12, 0], transition: { duration: 0.8 } },
  sad: { x: 0, y: 6 },
  sulk: { x: 0, y: 4 },
}
const still = { x: 0, y: 0 } // with reduced motion: no shiver, no hop

// The character's face. `look` is where the pupils point, -1..1 on each axis.
function Face({ mood, look, reduce }) {
  const blink = useBlink()
  const pupil = mood === 'scared' ? 1.3 : 1 // scared pupils get bigger
  const eyeY = mood === 'sad' ? 62 : 55
  const ink = '#111'

  return (
    <motion.svg className="face" viewBox="0 -10 220 170" aria-hidden="true" animate={reduce ? still : faceMotion[mood]}>
      {/* eyebrows */}
      {brows[mood].map((d, i) => (
        <motion.path
          key={i}
          initial={false}
          animate={{ d }}
          stroke={ink}
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
        />
      ))}

      {/* eyes: white circles, pupils follow the cursor, the eye squashes to blink */}
      {[60, 160].map((cx) => (
        <motion.g
          key={cx}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          animate={{ scaleY: blink ? 0.08 : 1 }}
          transition={{ duration: 0.08 }}
        >
          <circle cx={cx} cy={eyeY} r="34" fill="#fff" />
          {/* size as an attribute and scale, not CSS `r`: Safari ignores `r` in CSS */}
          <motion.circle
            cx={cx}
            cy={eyeY}
            r="12"
            fill={ink}
            initial={false}
            animate={{ x: look.x * 9, y: look.y * 7, scale: pupil }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          />
          {/* sad eyelids */}
          {mood === 'sad' && <rect x={cx - 36} y={eyeY - 36} width="72" height="30" style={{ fill: 'var(--body)' }} /* the top color of the head */ />}
        </motion.g>
      ))}

      {/* a tear: wells up in the corner of the eye when he gives up, rolls down after you leave */}
      {(mood === 'sulk' || mood === 'sad') && (
        <motion.g
          style={{ transformBox: 'fill-box', transformOrigin: '50% 0%' }}
          initial={{ scale: 0, opacity: 0 }}
          animate={
            reduce ? { scale: 1, opacity: 1, y: 0 }
            : mood === 'sulk' ? { scale: [1, 1.08, 1], opacity: 1, y: 0 }
            : { scale: 1, y: [0, 40], opacity: [1, 0] }
          }
          transition={
            mood === 'sulk'
              ? { scale: { duration: 1.2, repeat: Infinity }, opacity: { duration: 0.3 } }
              : { duration: 1.6, repeat: Infinity, ease: 'easeIn' }
          }
        >
          <path d="M184 86 C184 86 172 102 172 111 a12 12 0 0 0 24 0 C196 102 184 86 184 86 Z" fill="#7cc8ff" />
          <ellipse cx="179" cy="110" rx="3" ry="5" fill="#fff" opacity="0.8" />
        </motion.g>
      )}

      {/* mouth changes with the mood */}
      {mood === 'calm' && <path d="M88 118 Q110 134 132 118" stroke={ink} strokeWidth="7" fill="none" strokeLinecap="round" />}
      {mood === 'scared' && <ellipse cx="110" cy="124" rx="10" ry="13" fill={ink} />}
      {mood === 'happy' && <path d="M78 110 Q110 150 142 110 Z" fill={ink} />}
      {mood === 'glad' && <path d="M86 122 Q114 130 138 108" stroke={ink} strokeWidth="7" fill="none" strokeLinecap="round" />}
      {mood === 'sad' && <path d="M90 132 Q110 116 130 132" stroke={ink} strokeWidth="7" fill="none" strokeLinecap="round" />}
      {mood === 'sulk' && <path d="M92 126 L128 126" stroke={ink} strokeWidth="7" fill="none" strokeLinecap="round" />}
    </motion.svg>
  )
}

// The window size, kept up to date on resize.
function useWindowSize() {
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight })
  useEffect(() => {
    const update = () => setSize({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])
  return size
}

// The head's shape for a window: a half ellipse as wide as the screen. On phones it's a half circle;
// on wide screens the arc is flattened (at most a third of the height), or the face would sink off screen.
// Hair puffs are spread evenly along the arc, so there are more of them on wider screens.
function headShape(w, h) {
  const rx = w / 2 // horizontal radius: half the screen
  const ry = Math.min(rx, h * 0.34) // vertical radius: the arc's height
  const puff = Math.min(w * 0.2, ry * 0.55) // puff size
  const top = puff / 2 + 8 // room above the head for the hair

  // walk along the arc in small steps, measuring its length
  const steps = 400
  const points = []
  let length = 0
  for (let i = 0; i <= steps; i++) {
    const t = -Math.PI / 2 + (Math.PI * i) / steps // from the left side, over the top, to the right side
    const p = { x: rx + rx * Math.sin(t), y: ry - ry * Math.cos(t) }
    if (i > 0) length += Math.hypot(p.x - points[i - 1].x, p.y - points[i - 1].y)
    points.push({ ...p, at: length })
  }
  // then drop a puff every equal stretch of that length
  const count = Math.max(7, Math.round(length / (puff * 0.8)) + 1)
  const hair = Array.from({ length: count }, (_, i) => {
    const target = (length * i) / (count - 1)
    return points.find((p) => p.at >= target) ?? points[steps]
  })
  return { rx, ry, puff, top, hair }
}

export default function App() {
  const [status, setStatus] = useState('asking') // asking → stayed or left
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [look, setLook] = useState({ x: 0, y: 0 })
  const [worried, setWorried] = useState(false)
  const [hoverStay, setHoverStay] = useState(false) // the cursor is on Stay: the character smirks
  const [tries, setTries] = useState(0) // how many times the button has escaped
  const dodged = useRef(false) // a tap that the button dodged must not count as a click
  const lastJump = useRef(0) // when the button last jumped, ms
  const reduce = useReducedMotion() // the system asks for less motion: the button stays put
  const gaveUp = tries >= GIVE_UP
  const { w, h } = useWindowSize()
  const head = headShape(w, h)
  const buttonRef = useRef(null) // the button: where it is now
  const homeRef = useRef(null) // its wrapper never moves: where the button started
  const faceRef = useRef(null)
  const titleRef = useRef(null)
  const stayRef = useRef(null)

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

  // Picks where the button lands: on screen, not on the title, Stay or the face,
  // not too close to the cursor; prefers jumping away from the cursor, and short jumps.
  function findSpot(cx, cy, box, cursor) {
    const gap = 16
    const blocked = [titleRef, stayRef, faceRef].map((r) => r.current.getBoundingClientRect())
    const fits = (x, y) => {
      const l = x - box.width / 2
      const r = x + box.width / 2
      const t = y - box.height / 2
      const b = y + box.height / 2
      if (l < gap || t < gap || r > window.innerWidth - gap || b > window.innerHeight - gap) return false
      return blocked.every((o) => r < o.left - gap || l > o.right + gap || b < o.top - gap || t > o.bottom + gap)
    }
    const away = { x: cx - cursor.x, y: cy - cursor.y }
    const awayLength = Math.hypot(away.x, away.y) || 1

    // Points of the flight to check, as a share of the jump. 1.4 = the jelly overshoot.
    // Strictest first: the whole flight is clear; then landing and overshoot; then just landing.
    const tiers = [
      [0.35, 0.7, 1, 1.4],
      [1, 1.4],
      [1],
    ]

    for (const checks of tiers) {
      let best = null
      let bestScore = -Infinity
      for (const dist of [JUMP, JUMP * 1.6, JUMP * 2.4]) {
        for (let angle = 0; angle < 360; angle += 15) {
          const dx = Math.cos((angle * Math.PI) / 180)
          const dy = Math.sin((angle * Math.PI) / 180)
          const x = cx + dx * dist
          const y = cy + dy * dist
          const clear = checks.every((k) => fits(cx + dx * dist * k, cy + dy * dist * k))
          if (!clear || Math.hypot(x - cursor.x, y - cursor.y) < SCARE * 1.4) continue
          const score = (dx * away.x + dy * away.y) / awayLength - (dist / JUMP) * 0.3
          if (score > bestScore) {
            bestScore = score
            best = { x, y }
          }
        }
      }
      if (best) return best
    }
    return { x: cx, y: cy } // nowhere to go at all: stay put
  }

  // If the cursor is too close to Unsubscribe, jump away from it.
  function runAway(e) {
    if (!buttonRef.current) {
      setWorried(false)
      return
    }
    const box = buttonRef.current.getBoundingClientRect()
    const distance = Math.hypot(box.left + box.width / 2 - e.clientX, box.top + box.height / 2 - e.clientY)
    setWorried(distance < WORRY)
    if (distance <= SCARE) jumpFrom(e.clientX, e.clientY)
  }

  // Jump away from a point (the cursor, or a finger on phones) and count the escape.
  function jumpFrom(px, py) {
    if (gaveUp || reduce) return
    const now = performance.now()
    if (now - lastJump.current < COOLDOWN) return // still flying from the last jump
    const box = buttonRef.current.getBoundingClientRect()
    const cx = box.left + box.width / 2 // button center on screen
    const cy = box.top + box.height / 2
    const spot = findSpot(cx, cy, box, { x: px, y: py })
    if (Math.hypot(spot.x - cx, spot.y - cy) < 20) return // nowhere to go: not an escape
    lastJump.current = now
    setTries((n) => n + 1)

    // The offset is measured from the button's starting place.
    const home = homeRef.current.getBoundingClientRect()
    setOffset({
      x: spot.x - (home.left + home.width / 2),
      y: spot.y - (home.top + home.height / 2),
    })
  }

  // Phones have no cursor: the button dodges the first taps instead.
  function onUnsubscribeDown(e) {
    dodged.current = e.pointerType !== 'mouse' && !gaveUp && !reduce
    if (dodged.current) jumpFrom(e.clientX, e.clientY)
  }

  function onUnsubscribeClick() {
    if (dodged.current) {
      dodged.current = false
      return
    }
    setStatus('left')
  }

  function startOver() {
    setStatus('asking')
    setOffset({ x: 0, y: 0 })
    setTries(0)
  }

  const title = status === 'asking' ? (gaveUp ? titles.gaveUp : titles.asking) : titles[status]

  const mood =
    status === 'stayed' ? 'happy'
    : status === 'left' ? 'sad'
    : hoverStay ? 'glad'
    : gaveUp ? 'sulk'
    : worried ? 'scared'
    : 'calm'

  return (
    <main onPointerMove={onMove}>

      <section
        className="body"
        style={{
          top: head.top,
          paddingTop: head.ry * 0.42,
          borderRadius: `${head.rx}px ${head.rx}px 0 0 / ${head.ry}px ${head.ry}px 0 0`,
        }}
      >
        {/* hair: round puffs along the arc of the head, from one side over the top to the other */}
        <div className="hair" aria-hidden="true">
          {head.hair.map((p, i) => (
            <span
              key={i}
              style={{
                left: p.x,
                top: p.y,
                width: head.puff,
                height: head.puff,
                // the body's gradient, as big as the body, moved so this puff shows its own slice of it
                backgroundSize: `160px 160px, ${w}px ${h - head.top}px, auto`,
                backgroundPosition: `0 0, ${head.puff / 2 - p.x}px ${head.puff / 2 - p.y}px, 0 0`,
              }}
            />
          ))}
        </div>

        <div ref={faceRef} className="face-wrap">
          <Face mood={mood} look={look} reduce={reduce} />
        </div>

        {/* fixed-height title area: short and long titles take the same space, so the buttons don't jump */}
        <h1 ref={titleRef} className="title" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={title}
              initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -24, filter: 'blur(6px)' }}
              transition={{ duration: reduce ? 0 : 0.35, ease: 'easeOut' }}
            >
              {title}
            </motion.span>
          </AnimatePresence>
        </h1>

        <div className="actions">
          {status === 'asking' ? (
            <>
              <button
                ref={stayRef}
                className="btn primary"
                onClick={() => {
                  setHoverStay(false)
                  setStatus('stayed')
                }}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setHoverStay(true)}
                onPointerLeave={() => setHoverStay(false)}
              >
                Stay
              </button>
              <span ref={homeRef} className="home">
                <motion.button
                  ref={buttonRef}
                  className="btn"
                  onPointerDown={onUnsubscribeDown}
                  onClick={onUnsubscribeClick}
                  animate={offset}
                  transition={
                    reduce
                      ? { type: 'spring', stiffness: 300, damping: 30 } // calm, no wobble
                      : { type: 'spring', stiffness: 350, damping: 8 } // low damping = jelly wobble
                  }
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
