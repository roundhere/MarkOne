'use client'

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

export default function VideoPanel({ title, url }: { title: string; url?: string }) {
  const videoId = url ? extractYouTubeId(url) : null

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 border-b border-neutral-700 text-xs font-medium text-neutral-400 uppercase tracking-wider shrink-0">
        {title}
      </div>
      <div className="flex-1 relative bg-black">
        {videoId ? (
          <iframe
            src={`https://www.youtube.com/embed/${videoId}`}
            className="absolute inset-0 w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-neutral-600 text-sm">
            <div className="text-center">
              <div className="text-4xl mb-2">?</div>
              <div className="font-medium">{title}</div>
              <div className="text-xs mt-1 text-neutral-700">Fuege eine YouTube-URL ein</div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
