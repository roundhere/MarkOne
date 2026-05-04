'use client'
import { ResolvedPanel } from '@/lib/types'
import NotesPanel from './panels/NotesPanel'
import VideoPanel from './panels/VideoPanel'
import PDFPanel from './panels/PDFPanel'
import CalculatorPanel from './panels/CalculatorPanel'

interface Props {
  panels: ResolvedPanel[]
}

function PanelContent({ panel }: { panel: ResolvedPanel }) {
  switch (panel.type) {
    case 'notes':
    case 'transcript':
      return <NotesPanel title={panel.title} />
    case 'video':
      return <VideoPanel title={panel.title} url={panel.config?.url} />
    case 'calculator':
      return <CalculatorPanel title={panel.title} />
    default:
      return <PDFPanel title={panel.title} url={panel.config?.url} />
  }
}

export default function WorkspaceCanvas({ panels }: Props) {
  return (
    <div
      className="grid w-full h-full gap-1 p-1 bg-neutral-900"
      style={{
        gridTemplateColumns: 'repeat(12, 1fr)',
        gridTemplateRows: 'repeat(12, 1fr)',
      }}
    >
      {panels.map((panel) => (
        <div
          key={panel.slot}
          className="rounded-lg overflow-hidden bg-neutral-800 border border-neutral-700 flex flex-col"
          style={{
            gridColumn: `${panel.x + 1} / span ${panel.w}`,
            gridRow: `${panel.y + 1} / span ${panel.h}`,
          }}
        >
          <PanelContent panel={panel} />
        </div>
      ))}
    </div>
  )
}
