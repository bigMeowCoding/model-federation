import React from 'react'
import ReactDOM from 'react-dom/client'
import RemoteButton from './RemoteButton'
import RemoteInfo from './RemoteInfo'
import App from './App'

export async function bootstrap() {}

export async function mount() {
  const container = document.getElementById('subapp-root') || document.getElementById('remote-root')
  if (!container) return
  const path = window.location.pathname
  const root = ReactDOM.createRoot(container)
  if (path.startsWith('/period')) {
    root.render(<RemoteButton />)
  } else if (path.startsWith('/audit')) {
    root.render(<RemoteInfo />)
  } else {
    root.render(<App />)
  }
}

export async function unmount() {
  const container = document.getElementById('subapp-root') || document.getElementById('remote-root')
  if (!container) return
  // React 18 不支持通过 root 获取已存在的实例，这里简单清空容器
  container.innerHTML = ''
}

