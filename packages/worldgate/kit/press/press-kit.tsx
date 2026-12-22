'use client'
import Image from 'next/image'
import { useState } from 'react'

export function CopyBlock({ title, text, count = true }: { title: string; text: string; count?: boolean }) {
  const [state, setState] = useState('Copy')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setState('Copied')
    } catch {
      setState('Select the text and copy it')
    }
    setTimeout(() => setState('Copy'), 2400)
  }
  return (
    <div className="wg-copy">
      <header><h3>{title}</h3><button type="button" className="wg-link" onClick={() => void copy()} aria-label={`${state} ${title.toLowerCase()}`}>{state}</button></header>
      <p>{text}</p>
      {count ? <p className="wg-note">{text.split(/\s+/).length} words</p> : null}
    </div>
  )
}

export function FactSheet({ facts }: { facts: [string, string][] }) {
  return <dl className="wg-facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
}

export type Asset = { src: string; name: string; width: number; height: number }

export function AssetShelf({ assets }: { assets: Asset[] }) {
  return (
    <ul className="wg-assets">
      {assets.map((a) => (
        <li key={a.src}>
          <Image src={a.src} alt={a.name} width={a.width} height={a.height} sizes="(max-width: 700px) 50vw, 280px" />
          <p>{a.name}<small>{a.width} × {a.height}</small></p>
          <a className="wg-link" href={a.src} download>Download {a.name.toLowerCase()}</a>
        </li>
      ))}
    </ul>
  )
}
