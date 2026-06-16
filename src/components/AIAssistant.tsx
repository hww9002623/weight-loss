'use client'

import { useState, useRef, useEffect, useCallback } from 'react'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

interface AIAssistantProps {
  chapterTitle: string
  chapterContent: string[]
}

export default function AIAssistant({ chapterTitle, chapterContent }: AIAssistantProps) {
  const [expanded, setExpanded] = useState(false)
  const [history, setHistory] = useState<Message[]>([])
  const [question, setQuestion] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const abortRef = useRef<AbortController | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const mountedRef = useRef(true)
  const [showInput, setShowInput] = useState(false)

  useEffect(() => {
    if (expanded) {
      const t = setTimeout(() => setShowInput(true), 350)
      return () => clearTimeout(t)
    } else {
      setShowInput(false)
    }
  }, [expanded])

  // 卸载时中止请求
  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      abortRef.current?.abort()
    }
  }, [])

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight
    }
  }, [history, loading])

  const ask = useCallback(async () => {
    const q = question.trim()
    if (!q || loading) return

    setHistory((prev) => [...prev, { role: 'user', content: q }])
    setQuestion('')
    setLoading(true)
    setError('')
    // 埋点：记录用户提问
    try {
      const w = window as unknown as Record<string, unknown>
      if (typeof w.__trackQuestion === 'function') (w.__trackQuestion as (s: string) => void)(q)
    } catch (e) { /* ignore */ }
    abortRef.current = new AbortController()

    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          chapterTitle,
          chapterContent,
          history: history.slice(-10), // 最近 10 条对话作为上下文
        }),
        signal: abortRef.current.signal,
      })

      if (!res.ok) {
        let errorMsg = '请求失败'
        try {
          const err = await res.json()
          errorMsg = err.error || errorMsg
        } catch {}
        if (res.status === 429) errorMsg = '请求过于频繁，请稍后再试'
        else if (res.status >= 500) errorMsg = '服务暂时不可用，请稍后再试'
        if (mountedRef.current) setError(errorMsg)
        setLoading(false)
        return
      }

      const body = res.body
      if (!body) {
        if (mountedRef.current) setError('响应异常，请重试')
        setLoading(false)
        return
      }

      const reader = body.getReader()
      const decoder = new TextDecoder()
      let answer = ''
      let rafId = 0

      // rAF 节流更新，避免高频 setHistory
      const scheduleUpdate = () => {
        if (rafId) return
        rafId = requestAnimationFrame(() => {
          rafId = 0
          if (!mountedRef.current) return
          setHistory((prev) => {
            const next = [...prev]
            if (next.length > 0 && next[next.length - 1].role === 'assistant') {
              next[next.length - 1] = { role: 'assistant', content: answer }
            } else {
              next.push({ role: 'assistant', content: answer })
            }
            return next
          })
        })
      }

      try {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          answer += decoder.decode(value, { stream: true })
          scheduleUpdate()
        }
      } finally {
        if (rafId) cancelAnimationFrame(rafId)
        // 确保最终内容已更新
        if (mountedRef.current) {
          setHistory((prev) => {
            const next = [...prev]
            if (next.length > 0 && next[next.length - 1].role === 'assistant') {
              next[next.length - 1] = { role: 'assistant', content: answer }
            } else {
              next.push({ role: 'assistant', content: answer })
            }
            return next
          })
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name !== 'AbortError') {
        if (mountedRef.current) setError('网络错误，请重试')
      }
    } finally {
      if (mountedRef.current) setLoading(false)
      abortRef.current = null
    }
  }, [question, chapterTitle, chapterContent, loading])

  const handleSubmit = useCallback(() => {
    if (question.trim() && !loading) ask()
  }, [question, loading, ask])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleSubmit()
    }
  }

  const reset = () => {
    if (abortRef.current) abortRef.current.abort()
    setHistory([])
    setQuestion('')
    setError('')
    setLoading(false)
    setExpanded(false)
  }

  return (
    <div className="ai-section">
      <div className="ai-divider">
        <span className="ai-divider-line" />
        <span className="ai-divider-dot" />
        <span className="ai-divider-line" />
      </div>

      <button
        className={`ai-trigger ${expanded ? 'ai-trigger-hide' : ''}`}
        onClick={() => setExpanded(true)}
      >
        <span className="ai-trigger-icon">?</span>
        <span>还有疑问？</span>
      </button>

      <div className={`ai-panel-wrap ${expanded ? 'ai-panel-open' : ''}`}>
        <div className="ai-panel-inner">
          <div className="ai-panel">
            <div className="ai-header">
              <span className="ai-header-title">AI 小助手</span>
              <button className="ai-header-close" onClick={reset} aria-label="收起">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="ai-list" ref={listRef}>
              {history.length === 0 && !loading && (
                <p className="ai-welcome">
                  关于「{chapterTitle}」这一节，有什么不懂的可以问我。
                </p>
              )}

              {history.map((msg, i) => (
                <div key={i} className={`ai-msg ai-msg-${msg.role}`}>
                  {msg.role === 'assistant' && <span className="ai-msg-indicator" />}
                  <div className="ai-msg-text">{msg.content}</div>
                </div>
              ))}

              {loading && history[history.length - 1]?.role === 'user' && !history.some(m => m.role === 'assistant' && m.content.length > 0) && (
                <div className="ai-thinking">
                  <span>思考中</span>
                  <span className="ai-thinking-dots"><span /><span /><span /></span>
                </div>
              )}

              {error && <p className="ai-error" role="alert">{error}</p>}
            </div>

            {showInput && (
            <div className="ai-input-wrap">
              <input
                ref={inputRef}
                className="ai-input"
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="输入你的问题…"
                disabled={loading}
                aria-label="输入你的问题"
              />
              {question.trim() && !loading && (
                <button className="ai-send" onClick={handleSubmit} aria-label="发送">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </button>
              )}
            </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
