'use client'

import { useEffect, useState } from 'react'
import { Code } from '../Stage'

/** Words to paste into a coding agent. A name typed on the front page is already filled in, and it never left the browser. */
export function Prompt() {
  const [name, setName] = useState('')
  useEffect(() => { try { setName(sessionStorage.getItem('orbital-name') ?? '') } catch { /* private windows may refuse, and the words work without it */ } }, [])
  return (
    <Code>{`Read {HOST}/llms.txt and {HOST}/r/blueprint.json.
We are making the company ${name || '[your company name]'} out of Orbital.

1. Ask me the twelve questions, one at a time, in plain words. Wait for each answer.
2. Install the styles and only the parts we need.
3. Write my answers into the content files. Use facts I gave you and nothing else.
   No invented customers, figures or quotes.
4. Run the type check and the build.
5. Show me each page at phone size first, then on a laptop.`}</Code>
  )
}
