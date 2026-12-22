'use client'

import { useState, useSyncExternalStore } from 'react'
import type { Run, Runtime } from './contracts'

/** Reads a run and re-renders when it changes. Works with any runtime that keeps the contract. */
export function useRun(runtime: Runtime): Run {
  return useSyncExternalStore(runtime.subscribe, runtime.get, runtime.get)
}

/** Makes the runtime once for the life of the component. */
export function useRuntime<T extends Runtime>(make: () => T): T {
  return useState(make)[0]
}
