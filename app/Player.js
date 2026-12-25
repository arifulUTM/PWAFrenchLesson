'use client'
import { useState } from 'react'

const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0')
const speeds = [1, 1.25, 0.5, 0.75]

export default function Player({ ref, label, onPrev, onNext }) {
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [length, setLength] = useState(0)
  const [speed, setSpeed] = useState(1)
  const [repeat, setRepeat] = useState(false)
  const a = () => ref.current
  return (
    <div className="player">
      <audio ref={ref} loop={repeat}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onTimeUpdate={() => setTime(a().currentTime)}
        onDurationChange={() => setLength(a().duration || 0)}
        onLoadedMetadata={() => { a().playbackRate = speed }} />
      <p role="status">{label}</p>
      <div className="row seek">
        <span>{clock(time)}</span>
        <input type="range" aria-label="Position" min="0" max={length || 1} step="0.1" value={time} disabled={!length}
          onChange={e => { a().currentTime = +e.target.value; setTime(+e.target.value) }} />
        <span>{clock(length)}</span>
      </div>
      <div className="row keys">
        <button aria-label="Playback speed" onClick={() => {
          const next = speeds[(speeds.indexOf(speed) + 1) % speeds.length]
          setSpeed(next); a().playbackRate = next
        }}>{speed}×</button>
        <button aria-label="Previous track" onClick={onPrev}>⏮</button>
        <button aria-label="Back 5 seconds" disabled={!length} onClick={() => { a().currentTime -= 5 }}>−5s</button>
        <button className="play" aria-label={playing ? 'Pause' : 'Play'} disabled={!length}
          onClick={() => playing ? a().pause() : a().play()}>
          <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
            <path d={playing ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M8 5v14l11-7z'} />
          </svg>
        </button>
        <button aria-label="Forward 5 seconds" disabled={!length} onClick={() => { a().currentTime += 5 }}>+5s</button>
        <button aria-label="Next track" onClick={onNext}>⏭</button>
        <button aria-pressed={repeat} onClick={() => setRepeat(!repeat)}>Repeat</button>
      </div>
    </div>
  )
}
