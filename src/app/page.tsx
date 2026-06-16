'use client'

import { useEffect, useRef, useCallback, useState, useMemo } from 'react'
import DOMPurify from 'dompurify'
import { useNavigation } from '@/hooks/useNavigation'
import BMICalculator from '@/components/BMICalculator'
import BMRCalculator from '@/components/BMRCalculator'
import AIAssistant from '@/components/AIAssistant'

/* ====== 静态内容 ====== */
const aboutContent = {
  title: '关于课程',
  sections: [
    { heading: '课程理念', body: '「流动的身体」是一套专注于减脂与增肌的科学课程体系。我们相信，身体的变化不是一场对抗，而是一次合作。不节食、不盲目、不焦虑——用通俗易懂的方式，带你从底层理解身体运作的逻辑。' },
    { heading: '内容体系', body: '课程涵盖从基础认知到实操落地全链路。减脂侧包含营养学原理、运动方案、饮食安排等 6 大模块；增肌侧覆盖肌肉生长机制、训练技术、渐进负荷等 6 大模块。每个模块从原理讲起，落地到具体操作。' },
    { heading: '内容来源', body: '所有内容基于运动科学文献与循证实践编写，兼顾零基础入门与进阶提升。课程保持持续更新，确保与最新的科学共识同步。' },
    { heading: '适用人群', body: '零基础友好。无论你是刚开始了解减脂，还是已经有一定训练经验想要系统提升，都能在课程中找到适合自己的内容。唯一的要求是：愿意花时间读完并实践。' },
  ],
}

const faqContent = {
  title: '常见问题',
  items: [
    { q: '课程适合零基础吗？', a: '完全适合。课程从最基础的身体代谢原理讲起，无需任何前置知识。每个模块都从「为什么」开始，再讲「怎么做」。' },
    { q: '减脂和增肌可以同时进行吗？', a: '新手福利期内有可能实现身体重组（同时减脂与增肌）。课程过渡章对此有详细讲解，包括如何判断自己是否还在新手福利期。' },
    { q: '课程内容会更新吗？', a: '会。课程保持持续更新，确保内容与最新的科学共识同步。更新不会影响已学内容的阅读。' },
    { q: '需要去健身房吗？', a: '不需要。课程涵盖徒手训练和居家动作方案，健身房训练作为进阶补充。所有饮食方案也以日常食材为主。' },
    { q: '课程是免费的吗？', a: '是的。所有课程内容免费阅读，无需注册或登录。' },
    { q: '有学习进度追踪吗？', a: '有的。课程支持本地学习进度记录（存储在浏览器中），你可以随时查看自己学到了哪里。' },
  ],
}

const accentVars = ['--accent1', '--accent2', '--accent3', '--accent4', '--accent5']
const moduleAccent = (index: number) => accentVars[index % accentVars.length]

export default function Home() {
  const {
    theme, sidebarOpen, setSidebarOpen,
    activeModule, activeChapter, activeChapterModuleId,
    view, sidebarSection, setSidebarSection, modulesExpanded, setModulesExpanded,
    progressHook, activeModules, totalChapters, totalModules,
    adjacentChapters,
    isBmiTool, isBmrTool,
    switchTheme: hookSwitchTheme, openModule, openChapter,
    navigateToFlatChapter, goHome, sidebarClick, resetNavigation,
    isTransitioning, exitPhase, enterPhase, previousTheme,
  } = useNavigation()

  const mainBlobRef = useRef<HTMLDivElement>(null)
  const followBlobRef = useRef<HTMLDivElement>(null)
  const scrollBarRef = useRef<HTMLDivElement>(null)
  const sidebarRef = useRef<HTMLDivElement>(null)
  const mainHeadingRef = useRef<HTMLHeadingElement>(null)
  const viewContentRef = useRef<HTMLDivElement>(null)
  const snapshotRef = useRef<HTMLDivElement>(null)
  const [snapshotHTML, setSnapshotHTML] = useState('')

  // XSS 防护：用 DOMPurify 清理快照 HTML（白名单策略）
  const sanitizeHTML = useCallback((html: string) => {
    return DOMPurify.sanitize(html, {
      ALLOWED_TAGS: ['div', 'span', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'a', 'strong', 'em', 'br', 'img', 'blockquote', 'pre', 'code', 'table', 'thead', 'tbody', 'tr', 'td', 'th', 'hr', 'dl', 'dt', 'dd', 'figure', 'figcaption', 'section', 'article', 'header', 'footer', 'nav', 'main', 'aside', 'small', 'sub', 'sup', 'mark', 'abbr', 'cite', 'q', 'time'],
      ALLOWED_ATTR: ['class', 'id', 'title', 'alt', 'src', 'href', 'width', 'height', 'colspan', 'rowspan', 'scope', 'datetime', 'cite', 'dir', 'lang', 'tabindex', 'role', 'aria-label', 'aria-hidden', 'aria-expanded', 'aria-selected', 'aria-controls', 'aria-describedby', 'aria-live', 'aria-atomic', 'aria-current'],
      ALLOW_DATA_ATTR: false,
      ADD_ATTR: ['target', 'rel'],
    })
  }, [])

  const switchTheme = useCallback((t: 'fatloss' | 'muscle') => {
    if (t === theme || isTransitioning) return
    // 捕获当前内容快照（此时 html 还是旧主题，CSS 变量正确）
    if (viewContentRef.current) {
      setSnapshotHTML(sanitizeHTML(viewContentRef.current.innerHTML))
    }
    hookSwitchTheme(t)
  }, [theme, isTransitioning, hookSwitchTheme, sanitizeHTML])

  // 快照动画结束后清理
  useEffect(() => {
    if (enterPhase === 'idle' && exitPhase === 'idle' && !isTransitioning) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSnapshotHTML('')
    }
  }, [enterPhase, exitPhase, isTransitioning])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', '')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#f2efe8')
  }, [])

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    let rafId = 0
    let idleTimer: ReturnType<typeof setTimeout> | null = null
    let isIdle = false

    const setIdle = () => {
      isIdle = true
      if (mainBlobRef.current) {
        mainBlobRef.current.style.transition = 'transform 1.2s ease'
        mainBlobRef.current.style.transform = ''
      }
      if (followBlobRef.current) {
        followBlobRef.current.style.transition = 'opacity 1s ease'
        followBlobRef.current.style.opacity = '0'
      }
    }

    const resetIdle = () => {
      if (idleTimer) clearTimeout(idleTimer)
      if (isIdle) {
        isIdle = false
        if (mainBlobRef.current) mainBlobRef.current.style.transition = ''
        if (followBlobRef.current) {
          followBlobRef.current.style.transition = ''
          followBlobRef.current.style.opacity = '1'
        }
      }
      idleTimer = setTimeout(setIdle, 3000)
    }

    const handleMouseMove = (e: MouseEvent) => {
      resetIdle()
      if (rafId) return
      rafId = requestAnimationFrame(() => {
        rafId = 0
        if (isIdle) return
        const mx = e.clientX / window.innerWidth
        const my = e.clientY / window.innerHeight
        if (mainBlobRef.current) {
          mainBlobRef.current.style.transform = `translate(${(mx - 0.5) * 30}px, ${(my - 0.5) * 25}px) scale(${0.92 + my * 0.15})`
        }
        if (followBlobRef.current) {
          followBlobRef.current.style.transform = `translate(${e.clientX - 75}px, ${e.clientY - 75}px)`
        }
      })
    }

    let touchRafId = 0
    const handleTouchMove = (e: TouchEvent) => {
      resetIdle()
      if (touchRafId) return
      touchRafId = requestAnimationFrame(() => {
        touchRafId = 0
        const t = e.touches[0]
        const mx = t.clientX / window.innerWidth
        const my = t.clientY / window.innerHeight
        if (mainBlobRef.current) {
          mainBlobRef.current.style.transform = `translate(${(mx - 0.5) * 20}px, ${(my - 0.5) * 20}px) scale(${0.92 + my * 0.1})`
        }
      })
    }

    document.addEventListener('mousemove', handleMouseMove, { passive: true })
    document.addEventListener('touchmove', handleTouchMove, { passive: true })
    document.addEventListener('mouseenter', resetIdle, { passive: true })

    return () => {
      cancelAnimationFrame(rafId)
      cancelAnimationFrame(touchRafId)
      if (idleTimer) clearTimeout(idleTimer)
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('touchmove', handleTouchMove)
      document.removeEventListener('mouseenter', resetIdle)
    }
  }, [])

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    let ticking = false
    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const scrolled = Math.min(window.scrollY / (document.body.scrollHeight - window.innerHeight), 1)
          if (scrollBarRef.current) scrollBarRef.current.style.transform = `scaleY(${scrolled})`
          ticking = false
        })
        ticking = true
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (sidebarRef.current && !sidebarRef.current.contains(e.target as Node)) {
        setSidebarOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && sidebarOpen) {
        setSidebarOpen(false)
      }
    }
    document.addEventListener('click', handleClick)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('click', handleClick)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [setSidebarOpen, sidebarOpen])

  // 视图切换后聚焦标题
  useEffect(() => {
    if (mainHeadingRef.current) {
      mainHeadingRef.current.focus()
    }
  }, [view, sidebarSection])

  const aboutSections = aboutContent.sections
  const faqItems = faqContent.items

  return (
    <>
      {/* Skip to content link */}
      <a href="#main-content" className="skip-link">
        跳到主要内容
      </a>

      <div className="canvas-layer">
        <div className="mass-1" ref={mainBlobRef} />
        <div className="follow-blob" ref={followBlobRef} />
        <div className="mass-2" />
        <div className="mass-3" />
        <div className="mass-4" />
        <div className="geo-slice" />
        <div className="geo-slice-2" />
        <div className="geo-ring" />
        <div className="geo-tri" />
      </div>
      <div className="noise" />

      <div className="scroll-bar-track" />
      <div className="scroll-bar" ref={scrollBarRef} />

      {/* 进度条 */}
      {progressHook.loaded && view === 'home' && (
        <div
          className={`progress-bar-track${isTransitioning ? ' progress-bar-flipping' : ''}`}
          role="progressbar"
          aria-valuenow={Math.round(progressHook.getOverallProgress(activeModules))}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="学习进度"
        >
          <div
            className="progress-bar-fill"
            style={{ transform: `scaleX(${progressHook.getOverallProgress(activeModules) / 100})` }}
          />
        </div>
      )}

      <nav className={`sidebar${sidebarOpen ? ' open' : ''}`} ref={sidebarRef} aria-label="主导航">
        <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="菜单" aria-expanded={sidebarOpen} aria-controls="sidebar-menu">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <line x1="4" y1="7" x2="20" y2="7" />
            <line x1="4" y1="12" x2="16" y2="12" />
            <line x1="4" y1="17" x2="12" y2="17" />
          </svg>
        </button>
        <div className="sidebar-menu" id="sidebar-menu">
          <button className={`sidebar-item${sidebarSection === 'home' && !activeModule ? ' active' : ''}`} onClick={() => sidebarClick('home')}>首页</button>
          <button className={`sidebar-item${sidebarSection === 'about' ? ' active' : ''}`} onClick={() => { setSidebarOpen(false); sidebarClick('about') }}>关于课程</button>
          <button
            className={`sidebar-item${sidebarSection === 'modules' || view === 'module' ? ' active' : ''}`}
            onClick={() => {
              const willExpand = !modulesExpanded
              setModulesExpanded(willExpand)
              setSidebarSection('modules')
              if (willExpand) {
                resetNavigation()
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }
            }}
            aria-expanded={modulesExpanded}
          >
             课程模块
            <svg className={`sidebar-expand-arrow${modulesExpanded ? ' expanded' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
          <div className={`sidebar-sub-list${modulesExpanded ? ' open' : ''}`}>
            {activeModules.map((mod, i) => (
              <button key={mod.id} className={`sidebar-item sidebar-item-sub${activeModule?.id === mod.id ? ' active' : ''}`} onClick={() => openModule(mod)}>
                <span className="sb-bullet" style={{ background: `var(${moduleAccent(i)})` }} />
                {mod.title}
                {progressHook.loaded && (
                  <span className="sidebar-progress-text">
                    {progressHook.getModuleProgress(mod)}%
                  </span>
                )}
              </button>
            ))}
          </div>
          <button className={`sidebar-item${sidebarSection === 'tools' ? ' active' : ''}`} onClick={() => sidebarClick('tools')}>工具</button>
          <button className={`sidebar-item${sidebarSection === 'faq' ? ' active' : ''}`} onClick={() => sidebarClick('faq')}>常见问题</button>
        </div>
      </nav>

      <main id="main-content" className="container" tabIndex={-1}>
        {/* 退出面板快照 - 旧主题的 HTML 快照，执行淡出+缩小动画 */}
        {snapshotHTML && (
          <div
            ref={snapshotRef}
            className={`snapshot-panel ${exitPhase === 'exiting' ? 'exiting' : ''}`}
            data-theme={previousTheme === 'muscle' ? 'muscle' : 'fatloss'}
            dangerouslySetInnerHTML={{ __html: snapshotHTML }}
            aria-hidden="true"
          />
        )}

        {/* 主内容面板 - 新主题，执行淡入+放大动画 */}
        <div
          ref={viewContentRef}
          className={`view-content-wrap ${enterPhase === 'waiting' ? 'enter-waiting' : ''} ${enterPhase === 'entering' ? 'enter-animating' : ''}`}
        >
          <div className="theme-tabs fade-up" role="tablist" aria-label="主题切换">
            <button className={`theme-tab${theme === 'fatloss' ? ' active' : ''}`} onClick={() => switchTheme('fatloss')} role="tab" aria-selected={theme === 'fatloss'}>减脂</button>
            <div className="theme-tab-divider" aria-hidden="true" />
            <button className={`theme-tab${theme === 'muscle' ? ' active' : ''}`} onClick={() => switchTheme('muscle')} role="tab" aria-selected={theme === 'muscle'}>增肌</button>
          </div>
          {/* ====== 关于课程 ====== */}
          {sidebarSection === 'about' && (
            <div className="info-page view-enter">
              <nav className="breadcrumb fade-up" aria-label="面包屑">
                <button onClick={() => sidebarClick('home')}>首页</button>
                <span className="breadcrumb-sep" aria-hidden="true">/</span>
                <span className="breadcrumb-current" aria-current="page">关于课程</span>
              </nav>
              <h2 ref={mainHeadingRef} className="fade-up" tabIndex={-1}>{aboutContent.title}</h2>
              {aboutSections.map((sec, i) => (
                <div key={i} className="info-section fade-up">
                  <h3>{sec.heading}</h3>
                  <p className="chapter-para">{sec.body}</p>
                </div>
              ))}
              <div className="section-divider" style={{ marginTop: '2rem' }}><span className="line" /><span className="dot" /><span className="line" /></div>
              <button className="back-btn" onClick={() => sidebarClick('home')}>← 返回首页</button>
            </div>
          )}

          {/* ====== FAQ ====== */}
          {sidebarSection === 'faq' && (
            <div className="info-page view-enter">
              <nav className="breadcrumb fade-up" aria-label="面包屑">
                <button onClick={() => sidebarClick('home')}>首页</button>
                <span className="breadcrumb-sep" aria-hidden="true">/</span>
                <span className="breadcrumb-current" aria-current="page">常见问题</span>
              </nav>
              <h2 ref={mainHeadingRef} className="fade-up" tabIndex={-1}>{faqContent.title}</h2>
              <div className="faq-list">
                {faqItems.map((item, i) => (
                  <div key={i} className="faq-item fade-up">
                    <div className="faq-q">
                      <span className="faq-dot" />
                      <h4>{item.q}</h4>
                    </div>
                    <p className="chapter-para">{item.a}</p>
                  </div>
                ))}
              </div>
              <div className="section-divider" style={{ marginTop: '2rem' }}><span className="line" /><span className="dot" /><span className="line" /></div>
              <button className="back-btn" onClick={() => sidebarClick('home')}>← 返回首页</button>
            </div>
          )}

          {/* ====== 工具页 ====== */}
          {sidebarSection === 'tools' && (
            <div className="info-page view-enter">
              <nav className="breadcrumb fade-up" aria-label="面包屑">
                <button onClick={() => sidebarClick('home')}>首页</button>
                <span className="breadcrumb-sep" aria-hidden="true">/</span>
                <span className="breadcrumb-current" aria-current="page">工具</span>
              </nav>
              <h2 ref={mainHeadingRef} className="fade-up" tabIndex={-1}>实用工具</h2>
              <div className="tools-grid fade-up">
                <BMICalculator />
                <BMRCalculator />
              </div>
              <div className="section-divider" style={{ marginTop: '2rem' }}><span className="line" /><span className="dot" /><span className="line" /></div>
              <button className="back-btn" onClick={() => sidebarClick('home')}>← 返回首页</button>
            </div>
          )}

          {/* ====== 首页 ====== */}
          {(sidebarSection === 'home' || sidebarSection === 'modules') && view === 'home' && (
            <div key="home-view" className="view-enter">
              <div className="exhibition fade-up">
                <div className="exhibition-main">
                  <h1 className="exhibition-title" ref={mainHeadingRef} tabIndex={-1}>
                    流动的<span className="highlight">{theme === 'fatloss' ? '身体' : '力量'}</span>
                  </h1>
                  <p className="exhibition-sub">
                    <span>{theme === 'fatloss' ? '减脂不只是数字和计划。' : '增肌是力量与耐心的共振。'}</span>
                    <span>{theme === 'fatloss' ? '它是一场关于感知、能量与重塑的实践。' : '从底层原理开始，系统构建属于你的训练体系。'}</span>
                  </p>
                  <div className="exhibition-cta-group">
                    <button className="exhibition-cta" onClick={() => {
                      const el = document.querySelector('.gallery-grid')
                      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
                    }}>
                      浏览课程
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                    </button>
                    <button className="exhibition-cta" onClick={() => sidebarClick('about')}>
                      了解课程
                    </button>
                  </div>
                </div>
                <div className="exhibition-meta">
                  <div className="meta-entry">
                    <div className="meta-label">容量</div>
                    <div className="meta-value">{totalChapters} <span className="unit">课</span></div>
                    <div className="meta-note">{totalModules} 模块 · 系统构建</div>
                  </div>
                  <div className="meta-entry">
                    <div className="meta-label">进度</div>
                    <div className="meta-value">{progressHook.loaded ? progressHook.getCompletedCount(activeModules) : 0} <span className="unit">/ {totalChapters}</span></div>
                    <div className="meta-note">{progressHook.loaded ? `${progressHook.getOverallProgress(activeModules)}% 已完成` : '加载中...'}</div>
                  </div>
                  <div className="meta-entry">
                    <div className="meta-label">状态</div>
                    <div className="meta-value">进行<span className="unit"> 中</span></div>
                    <div className="meta-note">科学严谨 · 持续更新</div>
                  </div>
                </div>
              </div>

              <div className="section-divider fade-up">
                <span className="line" /><span className="dot" /><span className="line" />
              </div>

              <div className="gallery-label fade-up">
                <h2>课程模块</h2>
                <p>按顺序学习效果最佳</p>
              </div>
              <div className="gallery-grid fade-up" role="list">
                {activeModules.filter(m => m.id !== 'appendix').map((mod, i) => (
                  <button key={mod.id} className={`artwork-piece variant-${(i % 7) + 1}`} onClick={() => openModule(mod)} role="listitem" aria-label={`${mod.title}，${mod.chapters.length} 课时`}>
                    <div className="piece-number" style={{ color: `var(${moduleAccent(i)})` }}>{String(i + 1).padStart(2, '0')}</div>
                    <div className="ab-visual"><span></span><i></i><em></em></div>
                    <div className="piece-title">{mod.title}</div>
                    <div className="piece-count">{mod.chapters.length} 课时</div>
                    {progressHook.loaded && progressHook.getModuleProgress(mod) > 0 && (
                      <div className="piece-progress" style={{ color: `var(${moduleAccent(i)})` }}>
                        {progressHook.getModuleProgress(mod)}
                      </div>
                    )}
                  </button>
                ))}
              </div>

              <footer className="colophon fade-up">
                <div className="colophon-mark">吴武豪</div>
              </footer>
            </div>
          )}

          {/* ====== 模块详情 ====== */}
          {(sidebarSection === 'home' || sidebarSection === 'modules') && view === 'module' && activeModule && (
            <div className="module-detail view-enter">
              <nav className="breadcrumb fade-up" aria-label="面包屑">
                <button onClick={goHome}>首页</button>
                <span className="breadcrumb-sep" aria-hidden="true">/</span>
                <span className="breadcrumb-current" aria-current="page">{activeModule.title}</span>
              </nav>
              <div className="module-detail-header fade-up">
                <div className="module-detail-visual"><span></span><i></i><em></em></div>
                <h2 ref={mainHeadingRef} tabIndex={-1}>{activeModule.title}</h2>
                <p>{activeModule.description}</p>
              </div>
              <div className="chapter-list fade-up">
                {activeModule.chapters.map((ch, i) => (
                  <button key={ch.id} className="chapter-card" onClick={() => openChapter(ch, activeModule.id)}>
                    <div className="chapter-number">{String(i + 1).padStart(2, '0')}</div>
                    <div className="chapter-info">
                      <div className="chapter-title">{ch.title}</div>
                      {ch.group && <div className="chapter-group">{ch.group}</div>}
                    </div>
                    {progressHook.loaded && progressHook.isComplete(activeModule.id, ch.id) && (
                      <span className="chapter-check" aria-label="已完成">&#10003;</span>
                    )}
                    <svg className="chapter-arrow" fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ====== 章节内容 / 工具页 ====== */}
          {(sidebarSection === 'home' || sidebarSection === 'modules') && view === 'chapter' && (
            <div className="chapter-content view-enter">
              {/* 面包屑 */}
              <nav className="breadcrumb fade-up" aria-label="面包屑">
                <button onClick={goHome}>首页</button>
                <span className="breadcrumb-sep" aria-hidden="true">/</span>
                {isBmiTool || isBmrTool ? (
                  <>
                    <button onClick={() => sidebarClick('tools')}>工具</button>
                    <span className="breadcrumb-sep" aria-hidden="true">/</span>
                    <span className="breadcrumb-current" aria-current="page">{isBmiTool ? 'BMI 计算器' : 'BMR 计算器'}</span>
                  </>
                ) : activeChapter && activeChapterModuleId ? (
                  <>
                    <button onClick={() => {
                      const mod = activeModules.find(m => m.id === activeChapterModuleId)
                      if (mod) openModule(mod)
                    }}>{activeModules.find(m => m.id === activeChapterModuleId)?.title}</button>
                    <span className="breadcrumb-sep" aria-hidden="true">/</span>
                    <span className="breadcrumb-current" aria-current="page">{activeChapter.title}</span>
                  </>
                ) : null}
              </nav>

              {/* BMI 计算器 */}
              {isBmiTool && (
                <div className="fade-up">
                  <div className="chapter-content-header">
                    <h2 ref={mainHeadingRef} tabIndex={-1}>BMI 体重计算器</h2>
                  </div>
                  <BMICalculator />
                  <div className="tool-card" style={{ marginTop: '1.5rem', padding: '1.2rem' }}>
                    <p className="tool-note" style={{ marginBottom: '0.6rem' }}>中国成人标准。BMI 是参考不是绝对，肌肉量大的人 BMI 可能偏高但很健康。</p>
                    <div className="tool-table">
                      <div className="tool-row"><span className="tool-range">&lt; 18.5</span><span className="tool-label">偏瘦</span></div>
                      <div className="tool-row"><span className="tool-range">18.5 – 23.9</span><span className="tool-label">正常</span></div>
                      <div className="tool-row"><span className="tool-range">24 – 27.9</span><span className="tool-label">超重</span></div>
                      <div className="tool-row"><span className="tool-range">≥ 28</span><span className="tool-label">肥胖</span></div>
                    </div>
                  </div>
                </div>
              )}

              {/* BMR 计算器 */}
              {isBmrTool && (
                <div className="fade-up">
                  <div className="chapter-content-header">
                    <h2 ref={mainHeadingRef} tabIndex={-1}>BMR 基础代谢计算器</h2>
                  </div>
                  <BMRCalculator />
                  <div className="tool-card" style={{ marginTop: '1.5rem', padding: '1.2rem' }}>
                    <p className="tool-note" style={{ marginBottom: '0.6rem' }}>TDEE = BMR × 活动系数。减脂目标 = TDEE − 300~500 大卡。</p>
                    <div className="tool-formula">
                      <span>女性：447.593 + 9.247×体重 + 3.098×身高 − 4.330×年龄</span>
                    </div>
                    <div className="tool-formula" style={{ marginTop: '0.5rem' }}>
                      <span>男性：88.362 + 13.397×体重 + 4.799×身高 − 5.677×年龄</span>
                    </div>
                  </div>
                </div>
              )}

              {/* 普通章节内容 */}
              {activeChapter && !isBmiTool && !isBmrTool && (
                <>
                  <div className="chapter-content-header fade-up">
                    <h2 ref={mainHeadingRef} tabIndex={-1}>{activeChapter.title}</h2>
                  </div>
                  <div className="chapter-body">
                    {activeChapter.content.map((para, i) => (
                      <p key={i} className="chapter-para fade-up">{para}</p>
                    ))}
                    {activeChapter.tip && (
                      <div className="chapter-tip fade-up">
                        <span className="tip-marker" />
                        <p>{activeChapter.tip}</p>
                      </div>
                    )}
                    {activeChapter.takeaways && activeChapter.takeaways.length > 0 && (
                      <div className="chapter-takeaways fade-up">
                        <h4>核心要点</h4>
                        <ul>
                          {activeChapter.takeaways.map((t, i) => (
                            <li key={i}>{t}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <AIAssistant
                    key={activeChapter.id}
                    chapterTitle={activeChapter.title}
                    chapterContent={activeChapter.content}
                  />
                </>
              )}

              <div className="chapter-nav-bottom fade-up">
                {(() => {
                  const { prev, next } = adjacentChapters
                  return (
                    <>
                      {prev ? (
                        <button className="chapter-nav-btn chapter-nav-prev" onClick={() => navigateToFlatChapter(prev)}>
                          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 19l-7-7 7-7" />
                          </svg>
                          <div className="chapter-nav-label">
                            <span className="chapter-nav-hint">上一章</span>
                            <span className="chapter-nav-title">{prev.title}</span>
                          </div>
                        </button>
                      ) : <div />}
                      {next ? (
                        <button className="chapter-nav-btn chapter-nav-next" onClick={() => navigateToFlatChapter(next)}>
                          <div className="chapter-nav-label" style={{ textAlign: 'right' }}>
                            <span className="chapter-nav-hint">下一章</span>
                            <span className="chapter-nav-title">{next.title}</span>
                          </div>
                          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5l7 7-7 7" />
                          </svg>
                        </button>
                      ) : (
                        <button className="chapter-nav-btn chapter-nav-next" onClick={goHome}>
                          <div className="chapter-nav-label" style={{ textAlign: 'right' }}>
                            <span className="chapter-nav-hint">完成本模块</span>
                            <span className="chapter-nav-title">返回首页</span>
                          </div>
                          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                          </svg>
                        </button>
                      )}
                    </>
                  )
                })()}
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  )
}
