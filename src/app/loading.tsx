'use client'

import { useState, useEffect } from 'react'

export default function Loading() {
  const [stalled, setStalled] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setStalled(true), 3000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '1rem', background: 'var(--canvas)', color: 'var(--ink)',
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }} role="status" aria-label="页面加载中">
        <div style={{
          width: '3rem', height: '3rem', border: '3px solid color-mix(in srgb, var(--ink) 10%, transparent)',
          borderTopColor: 'var(--ink)', borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} aria-hidden="true" />
        <p style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>
          {stalled ? '加载时间过长，请刷新页面重试' : '加载中...'}
        </p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
