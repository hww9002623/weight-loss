'use client'

import { useEffect } from 'react'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Page error:', error)
  }, [error])

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '1rem', background: 'var(--canvas)', color: 'var(--ink)',
    }}>
      <div style={{ textAlign: 'center', maxWidth: '28rem' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }} role="img" aria-label="错误提示">&#128565;</div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>出错了</h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--muted)', marginBottom: '1.5rem' }}>
          页面加载出现问题，请重试
        </p>
        {error.digest && (
          <p style={{ fontSize: '0.625rem', color: 'var(--muted)', marginBottom: '1rem', fontFamily: 'monospace' }}>
            错误代码: {error.digest}
          </p>
        )}
        <button
          onClick={reset}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
            padding: '0.6rem 1.2rem', borderRadius: '8px',
            background: 'var(--ink)', color: 'var(--canvas)',
            border: 'none', cursor: 'pointer', fontSize: '0.875rem',
          }}
        >
          重试
        </button>
      </div>
    </div>
  )
}
