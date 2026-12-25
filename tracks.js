// Lists the audio files in public/book/audio before the app starts
const fs = require('fs')
const list = {}
for (const f of fs.readdirSync('public/book/audio')) {
  const m = f.match(/(?<!\d)(\d{1,2})[._ -](\d{1,2})(?!\d).*\.(mp3|m4a|wav|ogg)$/i)
  if (m) list[m[1].padStart(2, '0') + '.' + m[2].padStart(2, '0')] = f
}
fs.writeFileSync('public/book/tracks.json', JSON.stringify(list))
console.log(Object.keys(list).length + ' audio tracks found')
