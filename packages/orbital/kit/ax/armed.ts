'use client'

import { useEffect, useState } from 'react'

/** Words can appear under a moving finger. A button that agrees to them listens once they have been up this long. */
export const ARM_MS = 500

/** True when exactly these words have been on screen for half a second. Any change starts the wait again. */
export function useArmed(words: string): boolean {
  const [read, setRead] = useState<string | null>(null)
  useEffect(() => {
    const timer = setTimeout(() => setRead(words), ARM_MS)
    // Forget the old words at every change, or a text that comes back would be ready at once.
    return () => { clearTimeout(timer); setRead(null) }
  }, [words])
  return read === words
}
