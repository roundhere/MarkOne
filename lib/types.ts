export type PanelType = 'video' | 'pdf' | 'notes' | 'calculator' | 'web' | 'chat' | 'transcript'

export type TemplateName =
  | 'single_focus'
  | 'dual_focus'
  | 'triple_parallel'
  | 'focus_with_tools'
  | 'video_study'
  | 'writing'

export interface PanelConfig {
  url?: string
  query?: string
  placeholder?: string
}

export interface WorkspacePanel {
  slot: string
  type: PanelType
  title: string
  config?: PanelConfig
}

export interface GeneratedWorkspace {
  title: string
  intent_summary: string
  template: TemplateName
  panels: WorkspacePanel[]
  suggested_actions?: string[]
}

export interface ResolvedPanel extends WorkspacePanel {
  x: number
  y: number
  w: number
  h: number
}
