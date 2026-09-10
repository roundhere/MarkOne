import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { messages } = await req.json();

  if (!Array.isArray(messages)) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }

  try {
    const baseUrl = process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434';
    const model = process.env.OLLAMA_MODEL ?? 'gemma3:12b';

    const response = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages,
        stream: true,
      }),
    });

    if (!response.ok) throw new Error('Failed to fetch from Ollama');

    const reader = response.body?.getReader();
    if (!reader) throw new Error('No response body from Ollama');
    const decoder = new TextDecoder('utf-8');
    let result = '';

    return new NextResponse(
      new ReadableStream({
        async start(controller) {
          try {
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              const chunk = decoder.decode(value, { stream: true });
              result += chunk;

              const lines = result.split('\n');
              result = lines.pop() ?? '';
              for (const line of lines) {
                if (!line.trim()) continue;
                try {
                  controller.enqueue(JSON.stringify(JSON.parse(line)));
                } catch { /* partial chunk */ }
              }
            }
          } finally {
            controller.close();
          }
        },
      }),
      { headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in chat route:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
