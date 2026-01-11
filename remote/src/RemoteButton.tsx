import { useState } from 'react'

function RemoteButton() {
  const [count, setCount] = useState(0)
  return (
    <button onClick={() => setCount((c: number) => c + 1)}>
      Remote Button: {count}
    </button>
  )
}

export default RemoteButton
