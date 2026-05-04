'use client'
import { useState } from 'react'

export default function NotesPanel({ title }: { title: string }) {
  const [content, setContent] = useState('')

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 border-b border-neutral-700 text-xs font-medium text-neutral-400 uppercase tracking-wider shrink-0">
        {title}
      </div>
      <textarea
        className="flex-1 bg-transparent text-neutral-200 text-sm p-3 resize-none outline-none placeholder-neutral-600 font-mono"
        placeholder="Notizen eingeben..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />
    </div>
  )
}
