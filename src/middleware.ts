import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // 只拦截 /admin 路由
  if (pathname.startsWith('/admin')) {
    const host = request.headers.get('host') || ''

    // 只允许本机访问（localhost 或 127.0.0.1）
    const isLocal = host.startsWith('localhost') || host.startsWith('127.0.0.1') || host.startsWith('[::1]')

    if (!isLocal) {
      // 非本机访问，返回 404（不暴露 admin 存在）
      return NextResponse.rewrite(new URL('/_not-found', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*'],
}
