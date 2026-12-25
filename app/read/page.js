'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import Page from '../PdfPage'
import Contents from '../Contents'
import Player from '../Player'

export default function Book() {
  const [book, setBook] = useState(null)
  const [current, setCurrent] = useState(1)
  const [width, setWidth] = useState(0)
  const [msg, setMsg] = useState('Loading your book…')
  const player = useRef()
  const [track, setTrack] = useState('')
  const [zoom, setZoom] = useState(1)

  const openBook = useCallback(async () => {
    const pdf = await import('pdfjs-dist/build/pdf')
    pdf.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js'
    const doc = await pdf.getDocument({ url: '/book/book.pdf', isEvalSupported: false }).promise
    const v = (await doc.getPage(1)).getViewport({ scale: 1 })
    setMsg('Tap a yellow track number to listen')
    setBook({ doc, ratio: v.height / v.width })
    const last = Number(localStorage.getItem('page')) || 1
    setTimeout(() => document.getElementById('p' + last)?.scrollIntoView(), 100)
  }, [])

  useEffect(() => {
    const fit = () => setWidth(Math.min(800, document.documentElement.clientWidth - (window.innerWidth >= 900 ? 320 : 12)))
    fit()
    window.addEventListener('resize', fit)
    openBook().catch(() => setMsg('Book not found. Put it at public/book/book.pdf'))
    if ('serviceWorker' in navigator && location.hostname !== 'localhost') {
      navigator.serviceWorker.register('/sw.js')
      navigator.serviceWorker.ready.then(async () => {
        const used = performance.getEntriesByType('resource').map(e => e.name).filter(n => n.startsWith(location.origin))
        const cache = await caches.open('app')
        await cache.addAll(['/', '/read', '/pdf.worker.min.js', ...used])
      })
    }
  }, [openBook])

  const seen = useCallback(n => { setCurrent(n); localStorage.setItem('page', n) }, [])

  const play = useCallback(async track => {
    const list = await (await fetch('/book/tracks.json')).json()
    if (!list[track]) return setMsg('No audio file for ' + track)
    setTrack(track)
    player.current.src = '/book/audio/' + encodeURIComponent(list[track])
    player.current.play().catch(() => {})
    setMsg('Track ' + track)
  }, [])

  const jump = n => document.getElementById('p' + Math.min(book.doc.numPages, Math.max(1, n)))?.scrollIntoView()
  const step = async d => {
    const all = Object.keys(await (await fetch('/book/tracks.json')).json()).sort()
    const next = all[track ? all.indexOf(track) + d : 0]
    if (next) play(next)
  }
  const resize = d => {
    setZoom(z => Math.min(2, Math.max(1, z + d)))
    setTimeout(() => jump(current), 50)
  }

  return (
    <>
      <header>
        <a className="home" href="/">← Home</a>
        {book && <Contents doc={book.doc} current={current} />}
        {book && <div className="pager">
          <button aria-label="Previous page" onClick={() => jump(current - 1)}>‹</button>
          <input key={current} type="number" aria-label="Page number" defaultValue={current} min="1" max={book.doc.numPages}
            onKeyDown={e => e.key === 'Enter' && jump(+e.target.value)} />
          <span>of {book.doc.numPages}</span>
          <button aria-label="Next page" onClick={() => jump(current + 1)}>›</button>
        </div>}
        {book && <div className="zoom">
          <button aria-label="Zoom out" disabled={zoom === 1} onClick={() => resize(-0.25)}>−</button>
          <button aria-label="Zoom in" disabled={zoom === 2} onClick={() => resize(0.25)}>+</button>
        </div>}
        {book && <progress aria-label="Reading progress" value={current} max={book.doc.numPages} />}
      </header>
      <main>
        {book && Array.from({ length: book.doc.numPages }, (_, i) => (
          <Page key={i} num={i + 1} doc={book.doc} width={width * zoom} active={track} ratio={book.ratio} onSeen={seen} onPlay={play} />
        ))}
      </main>
      <Player ref={player} label={msg} onPrev={() => step(-1)} onNext={() => step(1)} />
    </>
  )
}
