import Link from 'next/link'

export default function NotFound() {
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '1rem', background: 'var(--canvas)', color: 'var(--ink)',
    }}>
      <div style={{ textAlign: 'center', maxWidth: '28rem' }}>
        <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }} role="img" aria-label="页面未找到">&#128269;</div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>页面不存在</h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--muted)', marginBottom: '1.5rem' }}>
          你访问的页面不存在或已被移除
        </p>
        <Link href="/" style={{
          display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
          padding: '0.6rem 1.2rem', borderRadius: '8px',
          background: 'var(--ink)', color: 'var(--canvas)',
          textDecoration: 'none', fontSize: '0.875rem',
        }}>
          返回首页
        </Link>
      </div>
    </div>
  )
}
