'use client'

import { useState, useCallback, useMemo, useRef, useEffect } from 'react'
import { modules } from '@/data/modules'
import { fitnessModules } from '@/data/fitnessModules'
import { useProgress } from '@/hooks/useProgress'
import type { Module, Chapter } from '@/types'

type View = 'home' | 'module' | 'chapter'
type SidebarSection = 'home' | 'about' | 'modules' | 'tools' | 'faq'

interface FlatChapter {
  id: string
  title: string
  moduleId: string
  moduleTitle: string
  isTool?: boolean
}

const TOOL_CHAPTERS: FlatChapter[] = [
  { id: 'bmi', title: 'BMI 计算器', moduleId: 'tools', moduleTitle: '实用工具', isTool: true },
  { id: 'bmr', title: 'BMR 计算器', moduleId: 'tools', moduleTitle: '实用工具', isTool: true },
]

function getAllChaptersFlat(mods: Module[]): FlatChapter[] {
  const real = mods.flatMap((mod) =>
    mod.chapters.map((ch) => ({
      id: ch.id,
      title: ch.title,
      moduleId: mod.id,
      moduleTitle: mod.title,
    }))
  )
  return [...real, ...TOOL_CHAPTERS]
}

export function useNavigation() {
  const [theme, setTheme] = useState<'fatloss' | 'muscle'>('fatloss')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeModule, setActiveModule] = useState<Module | null>(null)
  const [activeChapter, setActiveChapter] = useState<Chapter | null>(null)
  const [activeChapterModuleId, setActiveChapterModuleId] = useState<string>('')
  const [view, setView] = useState<View>('home')
  const [sidebarSection, setSidebarSection] = useState<SidebarSection>('home')
  const [modulesExpanded, setModulesExpanded] = useState(false)
  const [toolActive, setToolActive] = useState<'bmi' | 'bmr' | null>(null)
  
  // 双面板切换状态
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [exitPhase, setExitPhase] = useState<'idle' | 'exiting' | 'done'>('idle')
  const [enterPhase, setEnterPhase] = useState<'idle' | 'waiting' | 'entering' | 'done'>('idle')
  const [previousTheme, setPreviousTheme] = useState<'fatloss' | 'muscle'>('fatloss')

  // 用于清理 setTimeout
  const timeoutsRef = useRef<number[]>([])

  // 用 ref 跟踪当前章节，避免 openChapter 闭包陈旧
  const activeChapterRef = useRef<Chapter | null>(null)
  const activeChapterModuleIdRef = useRef<string>('')
  useEffect(() => { activeChapterRef.current = activeChapter }, [activeChapter])
  useEffect(() => { activeChapterModuleIdRef.current = activeChapterModuleId }, [activeChapterModuleId])

  // 组件卸载时清理所有 timeout
  useEffect(() => {
    return () => {
      timeoutsRef.current.forEach(id => clearTimeout(id))
    }
  }, [])

  const progressHook = useProgress()
  const activeModules = theme === 'fatloss' ? modules : fitnessModules
  const totalChapters = activeModules.reduce((s, m) => s + m.chapters.length, 0)
  const totalModules = activeModules.length

  const allFlatChapters = useMemo(() => getAllChaptersFlat(activeModules), [activeModules])

  const adjacentChapters = useMemo(() => {
    if (!activeChapter || !activeChapterModuleId) return { prev: null, next: null }
    const idx = allFlatChapters.findIndex(
      (c) => c.moduleId === activeChapterModuleId && c.id === activeChapter.id
    )
    if (idx === -1) return { prev: null, next: null }
    return {
      prev: idx > 0 ? allFlatChapters[idx - 1] : null,
      next: idx < allFlatChapters.length - 1 ? allFlatChapters[idx + 1] : null,
    }
  }, [activeChapter, activeChapterModuleId, allFlatChapters])

  const chapterProgress = useMemo(() => {
    if (!activeChapter || !activeChapterModuleId) return 0
    const idx = allFlatChapters.findIndex(
      (c) => c.moduleId === activeChapterModuleId && c.id === activeChapter.id
    )
    return idx >= 0 ? ((idx + 1) / allFlatChapters.length) * 100 : 0
  }, [activeChapter, activeChapterModuleId, allFlatChapters])

  const resetNavigation = useCallback(() => {
    setActiveModule(null)
    setActiveChapter(null)
    setActiveChapterModuleId('')
    setToolActive(null)
    setView('home')
    setSidebarSection('home')
  }, [])

  const switchTheme = useCallback((t: 'fatloss' | 'muscle') => {
    if (t === theme || isTransitioning) return

    // 清理之前的 timeout
    timeoutsRef.current.forEach(id => clearTimeout(id))
    timeoutsRef.current = []

    // 立即重置到首页，避免进场动画展示旧模块/章节内容
    resetNavigation()

    setIsTransitioning(true)
    setExitPhase('exiting')
    setEnterPhase('waiting')
    setPreviousTheme(theme)

    // 0.05秒后：切换主题 + 开始进入动画
    // 此时快照已经用旧主题的 CSS 变量渲染好了
    const t1 = window.setTimeout(() => {
      setTheme(t)
      setEnterPhase('entering')
      document.documentElement.setAttribute('data-theme', t === 'muscle' ? 'muscle' : '')
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'muscle' ? '#d4c8ba' : '#f2efe8')
    }, 50)

    // 0.6秒后：完成切换，清理状态
    const t2 = window.setTimeout(() => {
      setExitPhase('done')
      setEnterPhase('done')
      setModulesExpanded(false)

      const t3 = window.setTimeout(() => {
        setExitPhase('idle')
        setEnterPhase('idle')
        setIsTransitioning(false)
      }, 50)
      timeoutsRef.current.push(t3)
    }, 600)

    timeoutsRef.current.push(t1, t2)
  }, [theme, isTransitioning, resetNavigation])

  const openModule = useCallback((mod: Module) => {
    setActiveModule(mod)
    setActiveChapter(null)
    setActiveChapterModuleId('')
    setToolActive(null)
    setView('module')
    setSidebarSection('modules')
    setSidebarOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const openChapter = useCallback((ch: Chapter, moduleId: string) => {
    if (activeChapterRef.current && activeChapterModuleIdRef.current) {
      progressHook.markComplete(activeChapterModuleIdRef.current, activeChapterRef.current.id)
    }
    setActiveChapter(ch)
    setActiveChapterModuleId(moduleId)
    setView('chapter')
    setSidebarOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [progressHook])

  const navigateToFlatChapter = useCallback((target: FlatChapter | null) => {
    if (!target) {
      resetNavigation()
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    if (target.isTool) {
      if (activeChapterRef.current && activeChapterModuleIdRef.current) {
        progressHook.markComplete(activeChapterModuleIdRef.current, activeChapterRef.current.id)
      }
      setActiveChapter(null)
      setActiveChapterModuleId(target.moduleId)
      setToolActive(target.id as 'bmi' | 'bmr')
      setView('chapter')
      setSidebarSection('home')
      setSidebarOpen(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    const mod = activeModules.find((m) => m.id === target.moduleId)
    const ch = mod?.chapters.find((c) => c.id === target.id)
    if (ch) {
      openChapter(ch, target.moduleId)
    }
  }, [activeModules, progressHook, resetNavigation, openChapter])

  const goHome = useCallback(() => {
    resetNavigation()
    setModulesExpanded(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [resetNavigation])

  const goBack = useCallback(() => {
    if (view === 'chapter') {
      setActiveChapter(null)
      setActiveChapterModuleId('')
      setView('module')
    } else {
      goHome()
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [view, goHome])

  const sidebarClick = useCallback((section: SidebarSection) => {
    setSidebarOpen(false)
    setSidebarSection(section)
    if (section === 'home') {
      goHome()
    } else if (section === 'modules') {
      resetNavigation()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [goHome, resetNavigation])

  const isToolView = view === 'chapter' && activeChapterModuleId === 'tools'
  const isBmiTool = isToolView && toolActive === 'bmi'
  const isBmrTool = isToolView && toolActive === 'bmr'
  const showMobileNav = view === 'chapter'

  return {
    theme, setTheme,
    sidebarOpen, setSidebarOpen,
    activeModule, setActiveModule,
    activeChapter, setActiveChapter,
    activeChapterModuleId, setActiveChapterModuleId,
    view, setView,
    sidebarSection, setSidebarSection,
    modulesExpanded, setModulesExpanded,
    toolActive, setToolActive,
    progressHook,
    activeModules,
    totalChapters,
    totalModules,
    adjacentChapters,
    isToolView, isBmiTool, isBmrTool,
    switchTheme,
    openModule,
    openChapter,
    navigateToFlatChapter,
    goHome,
    goBack,
    sidebarClick,
    resetNavigation,
    isTransitioning,
    exitPhase,
    enterPhase,
    previousTheme,
  }
}
