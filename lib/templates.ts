import { TemplateName, GeneratedWorkspace, ResolvedPanel } from './types'

type SlotPosition = { x: number; y: number; w: number; h: number }
type Template = { description: string; slots: Record<string, SlotPosition> }

export const TEMPLATES: Record<TemplateName, Template> = {
  single_focus: {
    description: 'Eine Hauptquelle + Notizen daneben',
    slots: {
      main:  { x: 0, y: 0, w: 8, h: 12 },
      notes: { x: 8, y: 0, w: 4, h: 12 },
    },
  },
  dual_focus: {
    description: 'Zwei Quellen nebeneinander + Notizen unten',
    slots: {
      left:  { x: 0, y: 0, w: 6, h: 8 },
      right: { x: 6, y: 0, w: 6, h: 8 },
      notes: { x: 0, y: 8, w: 12, h: 4 },
    },
  },
  triple_parallel: {
    description: 'Drei Quellen parallel oben + Notizen unten',
    slots: {
      source1: { x: 0, y: 0, w: 4, h: 8 },
      source2: { x: 4, y: 0, w: 4, h: 8 },
      source3: { x: 8, y: 0, w: 4, h: 8 },
      notes:   { x: 0, y: 8, w: 12, h: 4 },
    },
  },
  focus_with_tools: {
    description: 'Hauptquelle + Notizen rechts + Werkzeug unten',
    slots: {
      main:  { x: 0, y: 0, w: 8, h: 8 },
      notes: { x: 8, y: 0, w: 4, h: 8 },
      tool:  { x: 0, y: 8, w: 12, h: 4 },
    },
  },
  video_study: {
    description: 'Video oben breit + Quelle unten links + Notizen unten rechts',
    slots: {
      video:  { x: 0, y: 0, w: 12, h: 6 },
      source: { x: 0, y: 6, w: 6,  h: 6 },
      notes:  { x: 6, y: 6, w: 6,  h: 6 },
    },
  },
  writing: {
    description: 'Referenzen links (1-2) + Schreibflaeche rechts gross',
    slots: {
      refs:       { x: 0, y: 0, w: 4, h: 6 },
      refs_extra: { x: 0, y: 6, w: 4, h: 6 },
      writing:    { x: 4, y: 0, w: 8, h: 12 },
    },
  },
}

export function resolveLayout(workspace: GeneratedWorkspace): ResolvedPanel[] {
  const template = TEMPLATES[workspace.template]
  return workspace.panels.map((panel) => ({
    ...panel,
    ...template.slots[panel.slot],
  }))
}

export function validateWorkspace(workspace: GeneratedWorkspace): string | null {
  const template = TEMPLATES[workspace.template]
  if (!template) return `Unknown template: '${workspace.template}'`

  const allowedSlots = new Set(Object.keys(template.slots))
  const usedSlots = new Set<string>()

  for (const panel of workspace.panels) {
    if (usedSlots.has(panel.slot)) return `Slot used twice: '${panel.slot}'`
    if (!allowedSlots.has(panel.slot)) return `Slot '${panel.slot}' not in template '${workspace.template}'`
    usedSlots.add(panel.slot)
  }
  return null
}
