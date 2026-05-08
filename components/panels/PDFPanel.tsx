'use client'
import { useState, useRef } from 'react'

type DragProps = { draggable: true; onDragStart: () => void; onDragEnd: () => void }

export default function PDFPanel({ title, url, dragProps }: { title: string; url?: string; dragProps?: DragProps }) {
  const [activeUrl, setActiveUrl] = useState(url ?? '')
  const [inputUrl, setInputUrl] = useState(url ?? '')
  const fileRef = useRef<HTMLInputElement>(null)

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && file.type === 'application/pdf') {
      setActiveUrl(URL.createObjectURL(file))
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div {...(dragProps ?? {})} className="px-3 py-2 border-b border-neutral-700 text-xs font-medium text-neutral-400 uppercase tracking-wider shrink-0 flex items-center gap-2 cursor-grab active:cursor-grabbing">
        <span className="truncate">{title}</span>
        {activeUrl && (
          <button
            onClick={() => { setActiveUrl(''); setInputUrl('') }}
            className="ml-auto shrink-0 text-neutral-600 hover:text-neutral-400 transition-colors"
          >
            &times;
          </button>
        )}
      </div>
      <div className="flex-1 relative">
        {activeUrl ? (
          <iframe src={activeUrl} className="absolute inset-0 w-full h-full border-0" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="w-full max-w-sm text-center">
              <div className="text-4xl mb-3 text-neutral-700">&#128196;</div>
              <div className="font-medium text-neutral-500 mb-4 text-sm">{title}</div>
              <button
                onClick={() => fileRef.current?.click()}
                className="w-full bg-stone-900 border border-dashed border-neutral-700 hover:border-neutral-500 rounded-lg px-4 py-3 text-xs text-neutral-500 hover:text-neutral-300 transition-all mb-3"
              >
                PDF-Datei auswaehlen
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={handleFile}
              />
              <div className="text-xs text-neutral-700 mb-2">oder URL eingeben</div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && setActiveUrl(inputUrl.trim())}
                  placeholder="https://... (PDF-URL)"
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
