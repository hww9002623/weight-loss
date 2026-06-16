'use client'

import { useEffect, useState, useRef, useCallback } from 'react'

interface TrackEvent {
  id: string
  type: 'visit' | 'click' | 'question' | 'api'
  ip: string
  ua: string
  timestamp: number
  data: Record<string, unknown>
}

interface Stats {
  online: number
  totalEvents: number
  last5min: number
  last1hour: number
  uniqueVisitors: number
  apiCalls: number
  apiTokens: number
  apiCost: number
}

interface ApiUsage {
  totalCalls: number
  totalTokens: number
  totalCost: number
  calls: Array<{
    timestamp: number
    model: string
    promptTokens: number
    completionTokens: number
    cost: number
    ip: string
  }>
}

// 解析 UA 为可读信息
function parseUA(ua: string) {
  if (!ua || ua === 'unknown') return '未知设备'
  const isMobile = /Mobile|Android|iPhone|iPad/i.test(ua)
  let browser = '未知浏览器'
  if (/Chrome/i.test(ua) && !/Edge|Edg/i.test(ua)) browser = 'Chrome'
  else if (/Safari/i.test(ua) && !/Chrome/i.test(ua)) browser = 'Safari'
  else if (/Firefox/i.test(ua)) browser = 'Firefox'
  else if (/Edge|Edg/i.test(ua)) browser = 'Edge'
  let os = ''
  if (/Windows/i.test(ua)) os = 'Windows'
  else if (/Mac OS/i.test(ua)) os = 'macOS'
  else if (/Android/i.test(ua)) os = 'Android'
  else if (/iPhone|iPad/i.test(ua)) os = 'iOS'
  else if (/Linux/i.test(ua)) os = 'Linux'
  return `${isMobile ? '📱' : '💻'} ${browser} · ${os}`
}

// 格式化时间
function formatTime(ts: number) {
  const d = new Date(ts)
  return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

function timeAgo(ts: number) {
  const diff = Math.floor((Date.now() - ts) / 1000)
  if (diff < 5) return '刚刚'
  if (diff < 60) return `${diff}秒前`
  if (diff < 3600) return `${Math.floor(diff / 60)}分钟前`
  return `${Math.floor(diff / 3600)}小时前`
}

// 事件类型标签
function EventTypeBadge({ type }: { type: string }) {
  const config: Record<string, { label: string; color: string }> = {
    visit: { label: '访问', color: 'var(--accent4)' },
    click: { label: '点击', color: 'var(--accent2)' },
    question: { label: '提问', color: 'var(--accent1)' },
    api: { label: 'API', color: 'var(--accent3)' },
  }
  const c = config[type] || config.visit
  return (
    <span style={{
      display: 'inline-block',
      padding: '2px 8px',
      borderRadius: '4px',
      fontSize: '10px',
      fontWeight: 500,
      letterSpacing: '0.05em',
      background: `color-mix(in srgb, ${c.color} 12%, transparent)`,
      color: c.color,
    }}>
      {c.label}
    </span>
  )
}

export default function AdminPage() {
  const [events, setEvents] = useState<TrackEvent[]>([])
  const [stats, setStats] = useState<Stats>({ online: 0, totalEvents: 0, last5min: 0, last1hour: 0, uniqueVisitors: 0, apiCalls: 0, apiTokens: 0, apiCost: 0 })
  const [apiUsage, setApiUsage] = useState<ApiUsage>({ totalCalls: 0, totalTokens: 0, totalCost: 0, calls: [] })
  const [connected, setConnected] = useState(false)
  const [filter, setFilter] = useState<string>('all')
  const [apiListOpen, setApiListOpen] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const autoScroll = useRef(true)

  // SSE 连接
  useEffect(() => {
    let es: EventSource
    let retryTimer: ReturnType<typeof setTimeout>

    function connect() {
      es = new EventSource('/api/events')

      es.onopen = () => setConnected(true)

      es.onmessage = (e) => {
        try {
          const msg = JSON.parse(e.data)
          if (msg.type === 'init') {
            setEvents(msg.events)
            setStats(msg.stats)
            if (msg.apiUsage) setApiUsage(msg.apiUsage)
          } else if (msg.type === 'event') {
            setEvents(prev => [...prev.slice(-999), msg.event])
            setStats(msg.stats)
            if (msg.apiUsage) setApiUsage(msg.apiUsage)
          } else if (msg.type === 'heartbeat') {
            setStats(msg.stats)
            if (msg.apiUsage) setApiUsage(msg.apiUsage)
          }
        } catch {}
      }

      es.onerror = () => {
        setConnected(false)
        es.close()
        retryTimer = setTimeout(connect, 3000)
      }
    }

    connect()
    return () => { es.close(); clearTimeout(retryTimer) }
  }, [])

  // 自动滚动到顶部（最新事件在顶部）
  useEffect(() => {
    if (autoScroll.current && listRef.current) {
      listRef.current.scrollTop = 0
    }
  }, [events])

  const handleScroll = useCallback(() => {
    if (!listRef.current) return
    const { scrollTop } = listRef.current
    autoScroll.current = scrollTop < 50
  }, [])

  // 过滤事件
  const filtered = filter === 'all' ? events : events.filter(e => e.type === filter)

  // 统计各类型事件数
  const typeCounts = events.reduce((acc, e) => {
    acc[e.type] = (acc[e.type] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--canvas)',
      color: 'var(--ink)',
      fontFamily: 'var(--font-heading-cn), var(--font-heading), "Times New Roman", Georgia, serif',
    }}>
      {/* 背景装饰 */}
      <div className="canvas-layer">
        <div className="mass-1" />
        <div className="mass-2" />
      </div>
      <div className="noise" />

      <div style={{
        maxWidth: '1100px',
        margin: '0 auto',
        padding: '2rem 1.5rem 3rem',
        position: 'relative',
        zIndex: 2,
      }}>
        {/* 头部 */}
        <header style={{ marginBottom: '2.5rem' }}>
          <div style={{
            fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
            fontSize: '0.65rem',
            fontWeight: 500,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: 'var(--muted-light)',
            marginBottom: '0.8rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}>
            <span style={{ width: '20px', height: '1px', background: 'color-mix(in srgb, var(--ink) 8%, transparent)', display: 'inline-block' }} />
            实时监控面板
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
            <h1 style={{
              fontFamily: 'var(--font-heading-cn), var(--font-heading), serif',
              fontSize: '2rem',
              fontWeight: 500,
              color: 'var(--ink)',
              letterSpacing: '-0.02em',
              lineHeight: 1.15,
            }}>
              流动的<span style={{ fontStyle: 'italic' }}>数据</span>
            </h1>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
              fontSize: '0.72rem',
              color: connected ? 'var(--accent2)' : 'var(--accent1)',
            }}>
              <span style={{
                width: '6px', height: '6px', borderRadius: '50%',
                background: connected ? 'var(--accent2)' : 'var(--accent1)',
                animation: connected ? 'pulse 2s ease-in-out infinite' : 'none',
              }} />
              {connected ? '已连接' : '重连中...'}
            </div>
          </div>
        </header>

        {/* 统计卡片 */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: '1px',
          background: 'var(--border)',
          borderRadius: '8px',
          overflow: 'hidden',
          marginBottom: '2rem',
        }}>
          {[
            { label: '在线访客', value: stats.online, unit: '人', accent: '--accent1' },
            { label: '5分钟事件', value: stats.last5min, unit: '条', accent: '--accent2' },
            { label: '1小时事件', value: stats.last1hour, unit: '条', accent: '--accent3' },
            { label: '独立访客', value: stats.uniqueVisitors, unit: '人', accent: '--accent4' },
            { label: '总事件数', value: stats.totalEvents, unit: '条', accent: '--accent5' },
          ].map((item) => (
            <div key={item.label} style={{
              padding: '1.2rem 1rem',
              background: 'var(--paper)',
              textAlign: 'center',
            }}>
              <div style={{
                fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
                fontSize: '9px',
                fontWeight: 500,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--muted-light)',
                marginBottom: '0.3rem',
              }}>{item.label}</div>
              <div style={{
                fontFamily: 'var(--font-heading-cn), var(--font-heading), serif',
                fontSize: '1.8rem',
                fontWeight: 500,
                color: `var(${item.accent})`,
                letterSpacing: '-0.02em',
                lineHeight: 1.1,
              }}>
                {item.value}
                <span style={{
                  fontSize: '0.6em',
                  fontWeight: 400,
                  color: 'var(--muted)',
                  fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
                }}> {item.unit}</span>
              </div>
            </div>
          ))}
        </div>

        {/* API 消耗统计 */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1px',
          background: 'var(--border)',
          borderRadius: '8px',
          overflow: 'hidden',
          marginBottom: '2rem',
        }}>
          <div style={{ padding: '1.2rem 1rem', background: 'var(--paper)' }}>
            <div style={{
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
              fontSize: '9px',
              fontWeight: 500,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--muted-light)',
              marginBottom: '0.5rem',
            }}>API 调用次数</div>
            <div style={{
              fontFamily: 'var(--font-heading-cn), var(--font-heading), serif',
              fontSize: '1.8rem',
              fontWeight: 500,
              color: 'var(--accent1)',
              letterSpacing: '-0.02em',
              lineHeight: 1.1,
            }}>
              {apiUsage.totalCalls}
              <span style={{
                fontSize: '0.6em',
                fontWeight: 400,
                color: 'var(--muted)',
                fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
              }}> 次</span>
            </div>
          </div>
          <div style={{ padding: '1.2rem 1rem', background: 'var(--paper)' }}>
            <div style={{
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
              fontSize: '9px',
              fontWeight: 500,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--muted-light)',
              marginBottom: '0.5rem',
            }}>Token 消耗</div>
            <div style={{
              fontFamily: 'var(--font-heading-cn), var(--font-heading), serif',
              fontSize: '1.8rem',
              fontWeight: 500,
              color: 'var(--accent3)',
              letterSpacing: '-0.02em',
              lineHeight: 1.1,
            }}>
              {apiUsage.totalTokens.toLocaleString()}
              <span style={{
                fontSize: '0.6em',
                fontWeight: 400,
                color: 'var(--muted)',
                fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
              }}> tokens</span>
            </div>
          </div>
          <div style={{ padding: '1.2rem 1rem', background: 'var(--paper)' }}>
            <div style={{
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
              fontSize: '9px',
              fontWeight: 500,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--muted-light)',
              marginBottom: '0.5rem',
            }}>预估费用</div>
            <div style={{
              fontFamily: 'var(--font-heading-cn), var(--font-heading), serif',
              fontSize: '1.8rem',
              fontWeight: 500,
              color: 'var(--accent2)',
              letterSpacing: '-0.02em',
              lineHeight: 1.1,
            }}>
              ${apiUsage.totalCost.toFixed(4)}
              <span style={{
                fontSize: '0.6em',
                fontWeight: 400,
                color: 'var(--muted)',
                fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
              }}> USD</span>
            </div>
          </div>
        </div>

        {/* 最近 API 调用 */}
        {apiUsage.calls.length > 0 && (
          <div style={{
            background: 'var(--paper)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            overflow: 'hidden',
            marginBottom: '2rem',
          }}>
            <button
              onClick={() => setApiListOpen(!apiListOpen)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
                padding: '0.8rem 1rem',
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                borderBottom: apiListOpen ? '1px solid var(--border)' : 'none',
              }}
            >
              <span style={{
                fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
                fontSize: '0.72rem',
                fontWeight: 500,
                color: 'var(--muted)',
                letterSpacing: '0.06em',
              }}>最近 API 调用 · {apiUsage.calls.length} 条</span>
              <svg
                width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--muted-light)" strokeWidth="1.5"
                style={{ transform: apiListOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s ease' }}
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            {apiListOpen && (
            <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
              {apiUsage.calls.slice(-20).reverse().map((call, i) => (
                <div key={i} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '0.6rem 1rem',
                  borderBottom: i < 19 ? '1px solid var(--border)' : 'none',
                  fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
                  fontSize: '0.75rem',
                }}>
                  <span style={{ color: 'var(--muted-light)', fontSize: '10px', minWidth: '60px' }}>
                    {formatTime(call.timestamp)}
                  </span>
                  <span style={{ color: 'var(--ink)', fontWeight: 400, flex: 1 }}>
                    {call.model}
                  </span>
                  <span style={{ color: 'var(--muted)', fontSize: '10px' }}>
                    输入: {call.promptTokens} / 输出: {call.completionTokens}
                  </span>
                  <span style={{ color: 'var(--accent2)', fontWeight: 500, fontSize: '10px' }}>
                    ${call.cost.toFixed(6)}
                  </span>
                </div>
              ))}
            </div>
            )}
          </div>
        )}

        {/* 事件类型过滤 */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          marginBottom: '1rem',
          padding: '3px',
          background: 'color-mix(in srgb, var(--ink) 4%, transparent)',
          borderRadius: '8px',
          width: 'fit-content',
        }}>
          {[
            { key: 'all', label: '全部' },
            { key: 'visit', label: '访问' },
            { key: 'click', label: '点击' },
            { key: 'question', label: '提问' },
            { key: 'api', label: 'API' },
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              style={{
                padding: '8px 14px',
                minHeight: '36px',
                border: 'none',
                borderRadius: '6px',
                background: filter === f.key ? 'var(--paper)' : 'transparent',
                color: filter === f.key ? 'var(--ink)' : 'var(--muted)',
                fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
                fontSize: '11px',
                fontWeight: 400,
                cursor: 'pointer',
                boxShadow: filter === f.key ? '0 1px 3px rgba(0,0,0,0.06)' : 'none',
                transition: 'background 0.3s ease, color 0.3s ease',
              }}
            >
              {f.label}
              {f.key !== 'all' && typeCounts[f.key] ? (
                <span style={{
                  marginLeft: '4px',
                  fontSize: '9px',
                  color: 'var(--muted-light)',
                }}>{typeCounts[f.key]}</span>
              ) : null}
            </button>
          ))}
        </div>

        {/* 事件列表 */}
        <div style={{
          background: 'var(--paper)',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          overflow: 'hidden',
        }}>
          <div style={{
            padding: '0.8rem 1rem',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <span style={{
              fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
              fontSize: '0.72rem',
              fontWeight: 500,
              color: 'var(--muted)',
              letterSpacing: '0.06em',
            }}>事件流 · {filtered.length} 条</span>
            <button
              onClick={() => { autoScroll.current = true; if (listRef.current) listRef.current.scrollTop = 0 }}
              style={{
                border: 'none',
                background: 'transparent',
                color: 'var(--muted-light)',
                fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
                fontSize: '10px',
                cursor: 'pointer',
                padding: '4px 8px',
                borderRadius: '4px',
              }}
            >
              ↑ 回到顶部
            </button>
          </div>

          <div
            ref={listRef}
            onScroll={handleScroll}
            style={{
              maxHeight: '60vh',
              overflowY: 'auto',
              padding: '0.5rem',
            }}
          >
            {filtered.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '3rem 1rem',
                fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
                fontSize: '0.82rem',
                color: 'var(--muted-light)',
                fontWeight: 300,
              }}>等待事件...</div>
            ) : (
              [...filtered].reverse().map((event, i) => (
                <div
                  key={event.id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.8rem',
                    padding: '0.7rem 0.8rem',
                    borderRadius: '8px',
                    marginBottom: '2px',
                    background: i === filtered.length - 1 ? 'color-mix(in srgb, var(--accent3) 4%, transparent)' : 'transparent',
                    transition: 'background 0.3s ease',
                    animation: i === filtered.length - 1 ? 'eventIn 0.3s ease forwards' : 'none',
                  }}
                >
                  {/* 时间 */}
                  <div style={{
                    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
                    fontSize: '10px',
                    color: 'var(--muted-light)',
                    fontWeight: 300,
                    minWidth: '60px',
                    flexShrink: 0,
                    paddingTop: '2px',
                  }}>
                    {formatTime(event.timestamp)}
                  </div>

                  {/* 类型标签 */}
                  <EventTypeBadge type={event.type} />

                  {/* 内容 */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
                      fontSize: '0.82rem',
                      fontWeight: 400,
                      color: 'var(--ink)',
                      lineHeight: 1.4,
                      wordBreak: 'break-word',
                    }}>
                      {event.type === 'visit' && (
                        <>访问了 <strong>{(event.data.page as string) || '未知页面'}</strong></>
                      )}
                      {event.type === 'click' && (
                        <>点击了 <strong>{(event.data.target as string) || '未知元素'}</strong></>
                      )}
                      {event.type === 'question' && (
                        <>{(event.data.question as string) || '未知问题'}</>
                      )}
                      {event.type === 'api' && (
                        <>API 调用: <strong>{(event.data.model as string) || '未知模型'}</strong> · {event.data.totalTokens} tokens</>
                      )}
                    </div>
                    <div style={{
                      fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
                      fontSize: '10px',
                      color: 'var(--muted-light)',
                      fontWeight: 300,
                      marginTop: '0.2rem',
                      display: 'flex',
                      gap: '0.8rem',
                      flexWrap: 'wrap',
                    }}>
                      <span>IP: {event.ip}</span>
                      <span>{parseUA(event.ua)}</span>
                      <span>{timeAgo(event.timestamp)}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 底部 */}
        <footer style={{
          marginTop: '2rem',
          paddingTop: '1.2rem',
          borderTop: '1px solid var(--border)',
          display: 'flex',
          justifyContent: 'center',
        }}>
          <div style={{
            fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
            fontSize: '10px',
            color: 'var(--muted)',
            fontWeight: 300,
            letterSpacing: '0.03em',
          }}>
            实时监控 · SSE 推送 · 内存存储
          </div>
        </footer>
      </div>

      <style jsx global>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        @keyframes eventIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}
