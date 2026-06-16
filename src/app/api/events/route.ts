import { subscribe, getRecentEvents, getStats, getApiUsage } from '@/lib/eventBus'

export const runtime = 'nodejs'

export async function GET(req: Request) {
  const encoder = new TextEncoder()

  const stream = new ReadableStream({
    start(controller) {
      // 先发送最近的事件和统计
      const init = JSON.stringify({
        type: 'init',
        events: getRecentEvents(200),
        stats: getStats(),
        apiUsage: getApiUsage(),
      })
      controller.enqueue(encoder.encode(`data: ${init}\n\n`))

      // 订阅新事件
      const unsub = subscribe((event) => {
        try {
          const data = JSON.stringify({
            type: 'event',
            event,
            stats: getStats(),
            apiUsage: getApiUsage(),
          })
          controller.enqueue(encoder.encode(`data: ${data}\n\n`))
        } catch {
          // 流已关闭
        }
      })

      // 定期发送心跳和统计更新
      const heartbeat = setInterval(() => {
        try {
          const hb = JSON.stringify({ type: 'heartbeat', stats: getStats(), apiUsage: getApiUsage() })
          controller.enqueue(encoder.encode(`data: ${hb}\n\n`))
        } catch {
          clearInterval(heartbeat)
        }
      }, 10000)

      // 连接关闭时清理
      req.signal.addEventListener('abort', () => {
        unsub()
        clearInterval(heartbeat)
        try { controller.close() } catch {}
      })
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  })
}
