// Files are kept on this device in IndexedDB
const open = () => new Promise((ok, no) => {
  const r = indexedDB.open('french', 1)
  r.onupgradeneeded = () => r.result.createObjectStore('files')
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error)
})
async function run(mode, fn) {
  const db = await open()
  return new Promise((ok, no) => {
    const t = db.transaction('files', mode), r = fn(t.objectStore('files'))
    t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error)
  })
}
export const save = (k, v) => run('readwrite', s => s.put(v, k))
export const load = k => run('readonly', s => s.get(k))
export const keys = () => run('readonly', s => s.getAllKeys())
