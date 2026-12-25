'use client'
import { useEffect, useState } from 'react'

// Table of contents, read from the PDF's own bookmarks
export default function Contents({ doc, current }) {
  const [items, setItems] = useState([])
  const [open, setOpen] = useState(false)
  useEffect(() => {
    ;(async () => {
      const list = []
      const walk = async (nodes, depth) => {
        for (const n of nodes) {
          const dest = typeof n.dest === 'string' ? await doc.getDestination(n.dest) : n.dest
          if (dest) list.push({ title: n.title, depth, page: (await doc.getPageIndex(dest[0])) + 1 })
          await walk(n.items || [], depth + 1)
        }
      }
      await walk((await doc.getOutline()) || [], 0)
      setItems(list)
    })().catch(() => {})
  }, [doc])
  const go = page => { setOpen(false); document.getElementById('p' + page)?.scrollIntoView() }
  let here = -1
  items.forEach((i, n) => { if (i.page <= current) here = n })
  return (
    <>
      <button className="toggle" aria-expanded={open} onClick={() => setOpen(!open)}>Contents</button>
      {open && <div className="shade" onClick={() => setOpen(false)} />}
      <nav className={open ? 'side open' : 'side'} aria-label="Contents">
        <div className="top">
          <strong>Contents</strong>
          <button className="toggle" onClick={() => setOpen(false)}>Close</button>
        </div>
        {items.length === 0 && <p>No contents found in this PDF.</p>}
        {items.map((i, n) => (
          <button key={n} onClick={() => go(i.page)} aria-current={n === here ? 'true' : undefined}
            className={i.depth ? 'item' : 'item part'}>
            <span>{i.title}</span><small>{i.page}</small>
          </button>
        ))}
      </nav>
    </>
  )
}
