import { GeneratedWorkspace } from './types'

const SYSTEM_PROMPT = `Du bist ein Workspace-Generator fuer eine Lern-App.
Aus dem Nutzer-Intent waehlst du EIN Template und fuellst seine Slots.
Layout-Positionen sind durch das Template festgelegt - du gibst NUR Template + Slot-Belegung zurueck.

VERFUEGBARE TEMPLATES (waehle GENAU EINES):

1. single_focus
   Slots: main, notes
   Wann: Eine Hauptquelle (Video oder PDF) + Notizen.

2. dual_focus
   Slots: left, right, notes
   Wann: Zwei Quellen sollen parallel sichtbar sein, Notizen darunter.

3. triple_parallel
   Slots: source1, source2, source3, notes
   Wann: Drei Quellen vergleichen (z.B. drei Paper).

4. focus_with_tools
   Slots: main, notes, tool
   Wann: Eine Hauptquelle + Notizen + Werkzeug (Calculator/Chat).

5. video_study
   Slots: video, source, notes
   Wann: Video schauen waehrend Folien/Skript daneben offen sind.

6. writing
   Slots: refs, refs_extra, writing
   Wann: Etwas schreiben (Essay, Hausarbeit) mit 1-2 Referenzquellen daneben.
   - refs fuer die erste/Haupt-Referenz.
   - refs_extra NUR wenn der Nutzer eine zweite Referenz hat.
   - writing ist die Schreibflaeche selbst (immer belegen).

REGELN:
- Genau ein Template waehlen.
- Slot-Namen muessen exakt aus den Slots des gewaehlten Templates stammen.
- Jeder Slot maximal einmal belegen.
- notes fast immer belegen (ausser bei writing, dort ist writing der Notiz-Ersatz).
- Panel-Typen sinnvoll waehlen: video, pdf, web, notes, calculator, chat.
- suggested_actions: 2-4 konkrete naechste Schritte.`

const SCHEMA = {
  type: 'object',
  required: ['title', 'intent_summary', 'template', 'panels'],
  properties: {
    title: { type: 'string' },
    intent_summary: { type: 'string' },
    template: {
      type: 'string',
      enum: ['single_focus', 'dual_focus', 'triple_parallel', 'focus_with_tools', 'video_study', 'writing'],
    },
    panels: {
      type: 'array',
      minItems: 1,
      maxItems: 4,
      items: {
        type: 'object',
        required: ['slot', 'type', 'title'],
        properties: {
          slot: {
            type: 'string',
            enum: ['main', 'notes', 'left', 'right', 'source1', 'source2', 'source3', 'tool', 'video', 'source', 'refs', 'refs_extra', 'writing'],
          },
          type: {
            type: 'string',
            enum: ['video', 'pdf', 'notes', 'calculator', 'web', 'chat', 'transcript'],
          },
          title: { type: 'string' },
          config: {
            type: 'object',
            properties: {
              url: { type: 'string' },
              query: { type: 'string' },
              placeholder: { type: 'string' },
            },
          },
        },
      },
    },
    suggested_actions: {
      type: 'array',
      items: { type: 'string' },
      maxItems: 4,
    },
  },
}

export async function generateWorkspace(intent: string): Promise<GeneratedWorkspace> {
  const baseUrl = process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434'

  const response = await fetch(`${baseUrl}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: process.env.OLLAMA_MODEL ?? 'gemma3:12b',
      prompt: `${SYSTEM_PROMPT}\n\nNutzer-Intent: '${intent}'`,
      stream: false,
      format: SCHEMA,
      options: { temperature: 0.3 },
    }),
    signal: AbortSignal.timeout(120_000),
  })

  if (!response.ok) {
    throw new Error(`Ollama error: ${response.status} ${response.statusText}`)
  }

  const data = await response.json()
  if (!data.response) {
    throw new Error(`Ollama: leere Antwort (model=${process.env.OLLAMA_MODEL ?? 'gemma3:12b'})`)
  }
  return JSON.parse(data.response) as GeneratedWorkspace
}
