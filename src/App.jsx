import { useState } from 'react'

export default function App() {
  const [left, setLeft] = useState(false)

  return (
    <main>
      {left ? (
        <p>You've unsubscribed. We'll miss you.</p>
      ) : (
        <div>
          <h1>Are you sure you want to leave?</h1>
          <button>Stay</button>
          <button onClick={() => setLeft(true)}>Unsubscribe</button>
        </div>
      )}
    </main>
  )
}
