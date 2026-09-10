import { NextRequest, NextResponse } from 'next/server'
import { generateWorkspace } from '@/lib/generate'
import { validateWorkspace, resolveLayout } from '@/lib/templates'

export async function POST(req: NextRequest) {
  const { intent } = await req.json()

  if (!intent || typeof intent !== 'string' || intent.trim().length < 5) {
    return NextResponse.json({ error: 'Intent zu kurz' }, { status: 400 })
  }

  try {
    const workspace = await generateWorkspace(intent.trim())

    const validationError = validateWorkspace(workspace)
    if (validationError) {
      return NextResponse.json({ error: `Validation: ${validationError}` }, { status: 422 })
    }

    const resolved = resolveLayout(workspace)
    return NextResponse.json({ workspace, resolved })
  } catch (err) {
    let message = 'Generierung fehlgeschlagen, bitte nochmal versuchen.'
    if (err instanceof Error && (err.message.includes('fetch failed') || err.message.includes('ECONNREFUSED'))) {
      message = "KI nicht erreichbar — läuft Ollama?"
    } else if (err instanceof Error) {
      message = err.message
    }
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
