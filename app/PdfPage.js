'use client'
import { useEffect, useRef, useState } from 'react'

// One page: drawn only when near the screen, so 500+ pages stay fast
export default function Page({ doc, num, width, ratio, onSeen, onPlay, active }) {
  const box = useRef(), canvas = useRef()
  const [near, setNear] = useState(false)
  const [r, setR] = useState(ratio)
  const [hits, setHits] = useState([])

  useEffect(() => {
    const a = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: '1000px 0px' })
    const b = new IntersectionObserver(([e]) => e.isIntersecting && onSeen(num), { rootMargin: '-50% 0px -50% 0px' })
    a.observe(box.current); b.observe(box.current)
    return () => { a.disconnect(); b.disconnect() }
  }, [num, onSeen])

  useEffect(() => {
    if (!near) return
    let task, stop = false
    ;(async () => {
      const page = await doc.getPage(num)
      if (stop) return
      const base = page.getViewport({ scale: 1 })
      const view = page.getViewport({ scale: width / base.width })
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const c = canvas.current
      c.width = view.width * dpr; c.height = view.height * dpr
      c.style.width = view.width + 'px'; c.style.height = view.height + 'px'
      setR(base.height / base.width)
      const ctx = c.getContext('2d')
      task = page.render({ canvasContext: ctx, viewport: view, transform: [dpr, 0, 0, dpr, 0, 0] })
      await task.promise
      const text = await page.getTextContent()
      const m = document.createElement('canvas').getContext('2d')
      m.font = '100px serif'
      const found = []
      for (const i of text.items) {
        for (const f of i.str.matchAll(/(?<!\d)(0[1-9]|1\d|2[0-5])\.\d{2}(?!\d)/g)) {
          const scale = i.width / (m.measureText(i.str).width || 1)
          const x = m.measureText(i.str.slice(0, f.index)).width * scale
          const [left, bottom] = view.convertToViewportPoint(i.transform[4] + x, i.transform[5])
          const h = i.height * view.scale
          found.push({ track: f[0], style: { left, top: bottom - h - 2, height: h + 6, width: m.measureText(f[0]).width * scale * view.scale } })
        }
      }
      if (!stop) setHits(found)
    })().catch(() => {})
    return () => { stop = true; task?.cancel() }
  }, [near, doc, num, width])

  return (
    <div ref={box} id={'p' + num} className="page" style={{ width, height: width * r, scrollMarginTop: 150 }}>
      {near && <canvas ref={canvas} />}
      {near && hits.map((h, n) => (
        <button key={n} className={h.track === active ? 'hit on' : 'hit'} style={h.style} aria-label={'Play ' + h.track} onClick={() => onPlay(h.track)} />
      ))}
    </div>
  )
}
