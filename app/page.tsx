'use client'
import { useState } from 'react'
import WorkspaceCanvas from '@/components/WorkspaceCanvas'
import { ResolvedPanel, TemplateName } from '@/lib/types'

type AppState = 'idle' | 'generating' | 'workspace'

const EXAMPLES = [
  'Analysis lernen mit 3blue1brown Vorlesung und Skript-PDF',
  'Bachelorarbeit: 3 NLP-Paper parallel lesen und Notizen machen',
  'Klausurvorbereitung LinAlg mit alten Klausuren als PDF und Taschenrechner',
  'Aufsatz ueber Klimawandel mit zwei wissenschaftlichen Quellen als PDF',
]

export default function Home() {
  const [state, setState] = useState<AppState>('idle')
  const [intent, setIntent] = useState('')
  const [panels, setPanels] = useState<ResolvedPanel[]>([])
  const [template, setTemplate] = useState<TemplateName>('single_focus')
  const [workspaceTitle, setWorkspaceTitle] = useState('')
  const [suggestedActions, setSuggestedActions] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)

  const generate = async () => {
    if (!intent.trim() || state === 'generating') return
    setError(null)
    setState('generating')

    try {
      const res = await fetch('/api/generate-workspace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ intent }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Unbekannter Fehler')

      setPanels(data.resolved)
      setTemplate(data.workspace.template)
      setWorkspaceTitle(data.workspace.title)
      setSuggestedActions(data.workspace.suggested_actions ?? [])
      setState('workspace')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler beim Generieren')
      setState('idle')
    }
  }

  if (state === 'workspace') {
    return (
      <div className="flex flex-col h-screen bg-stone-900">
        <div className="flex items-center justify-between px-4 py-2 border-b border-neutral-800 shrink-0">
          <span className="text-sm font-medium text-neutral-300 truncate">{workspaceTitle}</span>
          <div className="flex items-center gap-3 shrink-0 ml-3">
            {suggestedActions.slice(0, 2).map((action, i) => (
              <span key={i} className="hidden md:inline text-xs text-neutral-600 bg-stone-800 px-2 py-1 rounded">
                {action}
              </span>
            ))}
            <button
              onClick={() => { setState('idle'); setIntent('') }}
              className="text-xs text-neutral-500 hover:text-neutral-300 transition-colors whitespace-nowrap"
            >
              ? Neuer Workspace
            </button>
          </div>
        </div>
        <div className="flex-1 min-h-0">
          <WorkspaceCanvas panels={panels} template={template} />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-stone-950 flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-2xl">
        <h1 className="text-3xl font-semibold text-neutral-100 mb-1 text-center tracking-tight">
          MarkOne
        </h1>
        <p className="text-neutral-500 text-center mb-10 text-sm">
          Beschreibe was du lernen willst ? dein Workspace erscheint.
        </p>

        <div className="relative">
          <textarea
            className="w-full bg-stone-900 border border-neutral-700 rounded-xl text-neutral-100 text-base p-4 pr-20 resize-none outline-none placeholder-neutral-600 focus:border-neutral-500 transition-colors leading-relaxed"
            placeholder="z.B. Ich will Analysis lernen mit der 3blue1brown Vorlesung und meinem Skript-PDF..."
            rows={4}
            value={intent}
            onChange={(e) => setIntent(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) generate()
            }}
            disabled={state === 'generating'}
          />
          <button
            onClick={generate}
            disabled={!intent.trim() || state === 'generating'}
            className="absolute bottom-3 right-3 bg-white text-neutral-900 text-sm font-medium px-4 py-1.5 rounded-lg disabled:opacity-30 hover:bg-neutral-200 transition-all active:scale-95"
          >
            {state === 'generating' ? (
              <span className="animate-pulse">...</span>
            ) : (
              'Generate'
            )}
          </button>
        </div>

        {state === 'generating' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/80 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-4 p-6 text-center text-neutral-300 bg-stone-800 rounded-lg border border-stone-700 animate-pulse">
              <svg className="w-12 h-12 animate-spin" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
              </svg>
              <p className="text-sm">Workspace wird generiert...</p>
              <p className="text-xs italic text-neutral-500">{intent.trim()}</p>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 text-sm text-red-400 bg-red-950/50 border border-red-900/50 rounded-lg px-4 py-3 flex items-center justify-between">
            <span>{error}</span>
            <button
              onClick={generate}
              className="text-xs text-neutral-100 bg-red-600 hover:bg-red-700 px-2 py-1 rounded ml-4 transition-colors"
            >
              Wiederholen
            </button>
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-2 justify-center">
          {EXAMPLES.map((example) => (
            <button
              key={example}
              onClick={() => setIntent(example)}
              className="text-xs text-neutral-600 hover:text-neutral-400 bg-stone-900 hover:bg-stone-800 px-3 py-1.5 rounded-full border border-neutral-800 hover:border-neutral-700 transition-all"
            >
              {example}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
