'use client'
import { useState } from 'react'

function extractYouTubeId(url: string): string | null {
  const patterns = [
    /youtube\.com\/watch\?v=([^&]+)/,
    /youtu\.be\/([^?]+)/,
    /youtube\.com\/embed\/([^?]+)/,
  ]
  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match) return match[1]
  }
  return null
}

type DragProps = { draggable: true; onDragStart: () => void; onDragEnd: () => void }

export default function VideoPanel({ title, url, dragProps }: { title: string; url?: string; dragProps?: DragProps }) {
  const [inputUrl, setInputUrl] = useState(url ?? '')
  const [activeUrl, setActiveUrl] = useState(url ?? '')

  const videoId = activeUrl ? extractYouTubeId(activeUrl) : null

  return (
    <div className="flex flex-col h-full">
      <div {...(dragProps ?? {})} className="px-3 py-2 border-b border-neutral-700 text-xs font-medium text-neutral-400 uppercase tracking-wider shrink-0 flex items-center justify-between cursor-grab active:cursor-grabbing">
        <span>{title}</span>
        {videoId && (
          <button
            onClick={() => { setActiveUrl(''); setInputUrl('') }}
            className="text-neutral-600 hover:text-neutral-400 transition-colors"
          >
            &times;
          </button>
        )}
      </div>
      <div className="flex-1 relative bg-stone-950">
        {videoId ? (
          <iframe
            src={`https://www.youtube.com/embed/${videoId}`}
            className="absolute inset-0 w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="w-full max-w-sm text-center">
              <div className="text-4xl mb-3 text-neutral-700">&#9654;</div>
              <div className="font-medium text-neutral-500 mb-4 text-sm">{title}</div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && setActiveUrl(inputUrl.trim())}
                  placeholder="YouTube-URL einfuegen..."
                  className="flex-1 bg-stone-900 border border-neutral-700 rounded-lg px-3 py-1.5 text-xs text-neutral-300 placeholder-neutral-600 outline-none focus:border-neutral-500 transition-colors"
                />
                <button
                  onClick={() => setActiveUrl(inputUrl.trim())}
                  disabled={!inputUrl.trim()}
                  className="bg-white text-neutral-900 text-xs font-medium px-3 py-1.5 rounded-lg disabled:opacity-30 hover:bg-neutral-200 transition-all active:scale-95"
                >
                  Laden
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
