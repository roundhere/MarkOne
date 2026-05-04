'use client'
import { useState, useRef } from 'react'
import { Panel, Group, Separator } from 'react-resizable-panels'
import { ResolvedPanel, TemplateName } from '@/lib/types'
import NotesPanel from './panels/NotesPanel'
import VideoPanel from './panels/VideoPanel'
import PDFPanel from './panels/PDFPanel'
import CalculatorPanel from './panels/CalculatorPanel'

interface Props {
  panels: ResolvedPanel[]
  template: TemplateName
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

function HHandle() {
  return (
    <Separator className="w-1.5 shrink-0 bg-neutral-700 hover:bg-blue-500/70 active:bg-blue-500 transition-colors cursor-col-resize" />
  )
}

function VHandle() {
  return (
    <Separator className="h-1.5 shrink-0 bg-neutral-700 hover:bg-blue-500/70 active:bg-blue-500 transition-colors cursor-row-resize" />
  )
}

export default function WorkspaceCanvas({ panels: initialPanels, template }: Props) {
  const [slotContent, setSlotContent] = useState<Record<string, ResolvedPanel>>(
    () => Object.fromEntries(initialPanels.map(p => [p.slot, p]))
  )
  const dragSlot = useRef<string | null>(null)
  const [dropTarget, setDropTarget] = useState<string | null>(null)

  const swapSlots = (slotA: string, slotB: string) => {
    if (slotA === slotB) return
    setSlotContent(prev => {
      const a = prev[slotA]
      const b = prev[slotB]
      if (!a || !b) return prev
      return { ...prev, [slotA]: b, [slotB]: a }
    })
  }

  const slot = (name: string) => {
    const content = slotContent[name]
    const isTarget = dropTarget === name && dragSlot.current !== name

    if (!content) {
      return (
        <div className="h-full flex items-center justify-center bg-neutral-800/40 rounded-lg border border-dashed border-neutral-700 text-neutral-700 text-xs">
          leer
        </div>
      )
    }

    return (
      <div
        className={`flex flex-col h-full rounded-lg overflow-hidden bg-neutral-800 border transition-colors ${
          isTarget ? 'border-blue-500 bg-blue-950/20' : 'border-neutral-700'
        }`}
        onDragOver={(e) => { e.preventDefault(); setDropTarget(name) }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setDropTarget(null)
        }}
        onDrop={(e) => {
          e.preventDefault()
          if (dragSlot.current) swapSlots(dragSlot.current, name)
          setDropTarget(null)
        }}
      >
        <div
          draggable
          onDragStart={() => { dragSlot.current = name }}
          onDragEnd={() => { dragSlot.current = null; setDropTarget(null) }}
          className="h-3 shrink-0 cursor-grab active:cursor-grabbing bg-neutral-700/30 hover:bg-blue-500/40 transition-colors"
          title="Panel verschieben"
        />
        <PanelContent panel={content} />
      </div>
    )
  }

  const layout = (() => {
    switch (template) {
      case 'single_focus':
        return (
          <Group orientation="horizontal">
            <Panel defaultSize={67} minSize={20}>{slot('main')}</Panel>
            <HHandle />
            <Panel defaultSize={33} minSize={15}>{slot('notes')}</Panel>
          </Group>
        )

      case 'dual_focus':
        return (
          <Group orientation="vertical">
            <Panel defaultSize={67} minSize={30}>
              <Group orientation="horizontal">
                <Panel defaultSize={50} minSize={20}>{slot('left')}</Panel>
                <HHandle />
                <Panel defaultSize={50} minSize={20}>{slot('right')}</Panel>
              </Group>
            </Panel>
            <VHandle />
            <Panel defaultSize={33} minSize={15}>{slot('notes')}</Panel>
          </Group>
        )

      case 'triple_parallel':
        return (
          <Group orientation="vertical">
            <Panel defaultSize={67} minSize={30}>
              <Group orientation="horizontal">
                <Panel defaultSize={33} minSize={15}>{slot('source1')}</Panel>
                <HHandle />
                <Panel defaultSize={34} minSize={15}>{slot('source2')}</Panel>
                <HHandle />
                <Panel defaultSize={33} minSize={15}>{slot('source3')}</Panel>
              </Group>
            </Panel>
            <VHandle />
            <Panel defaultSize={33} minSize={15}>{slot('notes')}</Panel>
          </Group>
        )

      case 'focus_with_tools':
        return (
          <Group orientation="vertical">
            <Panel defaultSize={67} minSize={30}>
              <Group orientation="horizontal">
                <Panel defaultSize={67} minSize={20}>{slot('main')}</Panel>
                <HHandle />
                <Panel defaultSize={33} minSize={15}>{slot('notes')}</Panel>
              </Group>
            </Panel>
            <VHandle />
            <Panel defaultSize={33} minSize={15}>{slot('tool')}</Panel>
          </Group>
        )

      case 'video_study':
        return (
          <Group orientation="vertical">
            <Panel defaultSize={50} minSize={25}>{slot('video')}</Panel>
            <VHandle />
            <Panel defaultSize={50} minSize={25}>
              <Group orientation="horizontal">
                <Panel defaultSize={50} minSize={20}>{slot('source')}</Panel>
                <HHandle />
                <Panel defaultSize={50} minSize={20}>{slot('notes')}</Panel>
              </Group>
            </Panel>
          </Group>
        )

      case 'writing':
        return (
          <Group orientation="horizontal">
            <Panel defaultSize={33} minSize={15}>
              {slotContent['refs_extra'] ? (
                <Group orientation="vertical">
                  <Panel defaultSize={50} minSize={20}>{slot('refs')}</Panel>
                  <VHandle />
                  <Panel defaultSize={50} minSize={20}>{slot('refs_extra')}</Panel>
                </Group>
              ) : (
                slot('refs')
              )}
            </Panel>
            <HHandle />
            <Panel defaultSize={67} minSize={30}>{slot('writing')}</Panel>
          </Group>
        )
    }
  })()

  return (
    <div className="w-full h-full p-1 bg-neutral-900">
      {layout}
    </div>
  )
}
