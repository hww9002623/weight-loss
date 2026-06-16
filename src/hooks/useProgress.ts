'use client'

import { useCallback, useMemo, useSyncExternalStore } from 'react'
import type { Module } from '@/types'

const STORAGE_KEY = 'course-progress'

function getStorageKey(moduleId: string, chapterId: string) {
  return `${moduleId}:${chapterId}`
}

function getSnapshot(): string {
  if (typeof window === 'undefined') return '[]'
  try {
    return localStorage.getItem(STORAGE_KEY) || '[]'
  } catch {
    return '[]'
  }
}

function subscribeToProgress(callback: () => void) {
  window.addEventListener('storage', callback)
  window.addEventListener('progress-update', callback)
  return () => {
    window.removeEventListener('storage', callback)
    window.removeEventListener('progress-update', callback)
  }
}

function saveProgress(data: string) {
  try {
    localStorage.setItem(STORAGE_KEY, data)
  } catch {
    // localStorage quota exceeded or unavailable
  }
}

export function useProgress() {
  const raw = useSyncExternalStore(subscribeToProgress, getSnapshot, () => '[]')

  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )

  const completed = useMemo(() => {
    try {
      const arr: string[] = JSON.parse(raw)
      return new Set(arr)
    } catch {
      return new Set()
    }
  }, [raw])

  const markComplete = useCallback((moduleId: string, chapterId: string) => {
    const key = getStorageKey(moduleId, chapterId)
    const current = getSnapshot()
    const arr: string[] = JSON.parse(current)
    const set = new Set(arr)
    if (set.has(key)) return
    set.add(key)
    saveProgress(JSON.stringify([...set]))
    window.dispatchEvent(new CustomEvent('progress-update'))
  }, [])

  const isComplete = useCallback(
    (moduleId: string, chapterId: string) => completed.has(getStorageKey(moduleId, chapterId)),
    [completed]
  )

  const getModuleProgress = useCallback(
    (mod: Module) => {
      const total = mod.chapters.length
      if (total === 0) return 0
      const done = mod.chapters.filter((ch) => completed.has(getStorageKey(mod.id, ch.id))).length
      return Math.round((done / total) * 100)
    },
    [completed]
  )

  const getOverallProgress = useCallback(
    (modules: Module[]) => {
      let total = 0
      let done = 0
      for (const mod of modules) {
        total += mod.chapters.length
        for (const ch of mod.chapters) {
          if (completed.has(getStorageKey(mod.id, ch.id))) done++
        }
      }
      return total === 0 ? 0 : Math.round((done / total) * 100)
    },
    [completed]
  )

  const getCompletedCount = useCallback(
    (modules: Module[]) => {
      let count = 0
      for (const mod of modules) {
        for (const ch of mod.chapters) {
          if (completed.has(getStorageKey(mod.id, ch.id))) count++
        }
      }
      return count
    },
    [completed]
  )

  return {
    completed,
    loaded: hydrated,
    markComplete,
    isComplete,
    getModuleProgress,
    getOverallProgress,
    getCompletedCount,
  }
}
