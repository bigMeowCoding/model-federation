import { Suspense, lazy } from 'react'

const RemoteButton = lazy(() => import('remote/RemoteButton'))

function App() {
  return (
    <div style={{ padding: 24 }}>
      <h1>Host App</h1>
      <Suspense fallback={<div>Loading remote...</div>}>
        <RemoteButton />
      </Suspense>
    </div>
  )
}

export default App
