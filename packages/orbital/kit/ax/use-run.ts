'use client'

import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react'
import type { Run, Runtime } from './contracts'

/** Reads a run and re-renders when it changes. Works with any runtime that keeps the contract. */
export function useRun(runtime: Runtime): Run {
  return useSyncExternalStore(runtime.subscribe, runtime.get, runtime.get)
}

/** Calls `start` once, when the element is really on screen, so a demonstration does not play to nobody. */
export function useSight(box: RefObject<HTMLElement | null>, start: () => void) {
  const go = useRef(start)
  useEffect(() => { go.current = start })
  useEffect(() => {
    const seen = new IntersectionObserver(([entry]) => { if (entry?.isIntersecting) { seen.disconnect(); go.current() } }, { threshold: 0.3 })
    seen.observe(box.current!)
    return () => seen.disconnect()
  }, [box])
}

/** Makes the runtime once for the life of the component. */
export function useRuntime<T extends Runtime>(make: () => T): T {
  return useState(make)[0]
}
