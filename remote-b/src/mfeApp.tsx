import React from 'react'
import ReactDOM from 'react-dom/client'

function WelHome() {
  return (
    <div style={{ padding: 24 }}>
      <h2>Remote B 首页</h2>
      <p>来自 Remote B 的 /wel/index 页面。</p>
    </div>
  )
}

function WelNotice() {
  return (
    <div style={{ padding: 24 }}>
      <h2>Remote B 公告</h2>
      <p>来自 Remote B 的 /wel/notice 页面。</p>
    </div>
  )
}

export async function bootstrap() {}

export async function mount() {
  const container = document.getElementById('subapp-root') || document.getElementById('remote-root')
  if (!container) return
  const path = window.location.pathname
  const root = ReactDOM.createRoot(container)
  if (path.startsWith('/wel/index')) {
    root.render(<WelHome />)
  } else if (path.startsWith('/wel/notice')) {
    root.render(<WelNotice />)
  } else {
    root.render(<WelHome />)
  }
}

export async function unmount() {
  const container = document.getElementById('subapp-root') || document.getElementById('remote-root')
  if (!container) return
  container.innerHTML = ''
}

