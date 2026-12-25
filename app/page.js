'use client'
import { useEffect, useState } from 'react'

export default function Home() {
  const [page, setPage] = useState(0)
  const [install, setInstall] = useState(null)

  useEffect(() => {
    setPage(Number(localStorage.getItem('page')) || 0)
    const ask = e => { e.preventDefault(); setInstall(e) }
    window.addEventListener('beforeinstallprompt', ask)
    if ('serviceWorker' in navigator && location.hostname !== 'localhost') {
      navigator.serviceWorker.register('/sw.js')
      navigator.serviceWorker.ready.then(async () => {
        const used = performance.getEntriesByType('resource').map(e => e.name).filter(n => n.startsWith(location.origin))
        const cache = await caches.open('app')
        await cache.addAll(['/', '/manifest.json', ...used])
      }).catch(() => {})
    }
    return () => window.removeEventListener('beforeinstallprompt', ask)
  }, [])

  return (
    <div className="start">
      <h1 lang="fr">Bonjour !</h1>
      <p className="lead">What would you like to do today?</p>
      <a className="card book" href="/read">
        <strong>Book</strong>
        <span>Read and listen to the audio tracks</span>
        <b>{page > 1 ? 'Continue from page ' + page : 'Start reading'}</b>
      </a>
      <a className="card practice" href="/practice/index.html">
        <strong>Practice</strong>
        <span>Words, pronunciation and study notes</span>
        <b>Start practising</b>
      </a>
      {install && <button onClick={() => { install.prompt(); setInstall(null) }}>Install app</button>}
    </div>
  )
}
