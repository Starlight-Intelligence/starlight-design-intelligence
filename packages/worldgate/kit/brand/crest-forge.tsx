'use client'
import { useRef, useState } from 'react'
import { Crest } from './crest'
import { BASES, crestFor, FRAMES, HEARTS, MATERIALS, type CrestSpec, type HeartName, type Material } from './crest-parts'

const label = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function save(blob: Blob, file: string) {
  const url = URL.createObjectURL(blob)
  const a = Object.assign(document.createElement('a'), { href: url, download: file })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Type a name, get a mark, keep the file. Runs in the browser and sends nothing anywhere. */
export function CrestForge({ initial = 'The Tidewright Books' }: { initial?: string }) {
  const [name, setName] = useState(initial)
  const [own, setOwn] = useState<Partial<CrestSpec>>({})
  const [material, setMaterial] = useState<Material>('champagne')
  const stage = useRef<HTMLDivElement>(null)
  const parts = { ...crestFor(name || 'World'), ...own }
  const file = (name.trim() || 'world').toLowerCase().replace(/[^a-z0-9]+/g, '-')

  const source = () => {
    const svg = stage.current?.querySelector('svg')
    if (!svg) return ''
    const copy = svg.cloneNode(true) as SVGSVGElement
    copy.setAttribute('width', '1024')
    copy.setAttribute('height', '1024')
    copy.style.color = getComputedStyle(svg).color
    return new XMLSerializer().serializeToString(copy)
  }
  const png = () => {
    const img = new Image()
    img.onload = () => {
      const canvas = Object.assign(document.createElement('canvas'), { width: 1024, height: 1024 })
      canvas.getContext('2d')?.drawImage(img, 0, 0, 1024, 1024)
      canvas.toBlob((b) => b && save(b, `${file}-crest.png`))
    }
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source())}`
  }
  const choice = (title: string, key: keyof CrestSpec, options: string[]) => (
    <label className="wg-field">
      <span>{title}</span>
      <select value={parts[key]} onChange={(e) => setOwn((o) => ({ ...o, [key]: e.target.value as HeartName }))}>
        {options.map((o) => <option key={o} value={o}>{label(o)}</option>)}
      </select>
    </label>
  )
  return (
    <div className="wg-forge">
      <div className="wg-forge-stage" ref={stage} data-material={material}>
        <Crest name={name || 'World'} spec={parts} material={material} idPrefix="forge" />
        <p>{name || 'Your world'}</p>
      </div>
      <div className="wg-forge-controls">
        <label className="wg-field">
          <span>Name of your world, series or studio</span>
          <input value={name} maxLength={48} onChange={(e) => { setName(e.target.value); setOwn({}) }} />
        </label>
        <div className="wg-forge-row">
          {choice('Centre', 'heart', Object.keys(HEARTS))}
          {choice('Frame', 'frame', Object.keys(FRAMES))}
          {choice('Foot', 'base', Object.keys(BASES))}
        </div>
        <fieldset className="wg-swatches">
          <legend>Material</legend>
          {(Object.keys(MATERIALS) as Material[]).map((m) => (
            <label key={m}>
              <input type="radio" name="material" value={m} checked={material === m} onChange={() => setMaterial(m)} />
              <Crest name={name || 'World'} spec={parts} material={m} idPrefix={`swatch-${m}`} role="presentation" aria-label={undefined} />
              <span>{label(m)}</span>
            </label>
          ))}
        </fieldset>
        <div className="wg-actions">
          <button type="button" className="wg-button" onClick={() => save(new Blob([source()], { type: 'image/svg+xml' }), `${file}-crest.svg`)}>Download SVG</button>
          <button type="button" className="wg-button" data-kind="quiet" onClick={png}>Download PNG</button>
        </div>
        <p className="wg-note">Two people who type the same name get the same crest, so check that a mark is free before you register it.</p>
      </div>
    </div>
  )
}
