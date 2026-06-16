// 事件总线 - 内存存储 + SSE 广播
export interface TrackEvent {
  id: string
  type: 'visit' | 'click' | 'question' | 'api'
  ip: string
  ua: string
  timestamp: number
  data: Record<string, unknown>
}

// 内存事件队列，最多保留 1000 条
const MAX_EVENTS = 1000
const events: TrackEvent[] = []

// API 消耗统计
export interface ApiUsage {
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

const apiUsage: ApiUsage = {
  totalCalls: 0,
  totalTokens: 0,
  totalCost: 0,
  calls: [],
}

// SSE 订阅者
type Subscriber = (event: TrackEvent) => void
const subscribers = new Set<Subscriber>()

// 生成唯一 ID
function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}

// 添加事件并广播
export function pushEvent(event: Omit<TrackEvent, 'id' | 'timestamp'>): TrackEvent {
  const full: TrackEvent = {
    ...event,
    id: uid(),
    timestamp: Date.now(),
  }
  events.push(full)
  if (events.length > MAX_EVENTS) events.splice(0, events.length - MAX_EVENTS)
  // 广播给所有订阅者
  for (const sub of subscribers) {
    try { sub(full) } catch { /* 忽略断开的连接 */ }
  }
  return full
}

// 订阅事件流
export function subscribe(fn: Subscriber): () => void {
  subscribers.add(fn)
  return () => subscribers.delete(fn)
}

// 获取最近事件
export function getRecentEvents(limit = 100): TrackEvent[] {
  return events.slice(-limit)
}

// 记录 API 调用
export function trackApiCall(data: {
  model: string
  promptTokens: number
  completionTokens: number
  ip: string
}) {
  // DeepSeek 定价：输入 $0.14/1M tokens，输出 $0.28/1M tokens
  const inputCost = (data.promptTokens / 1_000_000) * 0.14
  const outputCost = (data.completionTokens / 1_000_000) * 0.28
  const cost = inputCost + outputCost
  const totalTokens = data.promptTokens + data.completionTokens

  apiUsage.totalCalls++
  apiUsage.totalTokens += totalTokens
  apiUsage.totalCost += cost
  apiUsage.calls.push({
    timestamp: Date.now(),
    model: data.model,
    promptTokens: data.promptTokens,
    completionTokens: data.completionTokens,
    cost,
    ip: data.ip,
  })

  // 最多保留 500 条调用记录
  if (apiUsage.calls.length > 500) apiUsage.calls.splice(0, apiUsage.calls.length - 500)

  // 同时记录为事件
  pushEvent({
    type: 'api',
    ip: data.ip,
    ua: '',
    data: {
      model: data.model,
      promptTokens: data.promptTokens,
      completionTokens: data.completionTokens,
      cost: cost.toFixed(6),
      totalTokens,
    },
  })
}

// 获取 API 使用统计
export function getApiUsage() {
  return { ...apiUsage }
}

// 获取统计摘要
export function getStats() {
  const now = Date.now()
  const last5min = events.filter(e => now - e.timestamp < 5 * 60 * 1000)
  const last1hour = events.filter(e => now - e.timestamp < 60 * 60 * 1000)
  const uniqueIPs = new Set(last1hour.map(e => e.ip))

  return {
    online: new Set(last5min.map(e => e.ip)).size,
    totalEvents: events.length,
    last5min: last5min.length,
    last1hour: last1hour.length,
    uniqueVisitors: uniqueIPs.size,
    apiCalls: apiUsage.totalCalls,
    apiTokens: apiUsage.totalTokens,
    apiCost: apiUsage.totalCost,
  }
}
