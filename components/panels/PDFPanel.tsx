'use client'

export default function PDFPanel({ title, url }: { title: string; url?: string }) {
  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 border-b border-neutral-700 text-xs font-medium text-neutral-400 uppercase tracking-wider shrink-0 flex items-center gap-2">
        <span>??</span>
        <span className="truncate">{title}</span>
        {url && (
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="ml-auto shrink-0 text-blue-400 hover:text-blue-300 text-xs"
          >
            Oeffnen ?
          </a>
        )}
      </div>
      <div className="flex-1 relative">
        {url ? (
          <iframe src={url} className="absolute inset-0 w-full h-full border-0" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-neutral-600 text-sm">
            <div className="text-center">
              <div className="text-4xl mb-2">??</div>
              <div className="font-medium">{title}</div>
              <div className="text-xs mt-1 text-neutral-700">Lade ein PDF hoch</div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
