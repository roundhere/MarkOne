'use client'
import { useState, useRef, useEffect } from 'react'

type DragProps = { draggable: true; onDragStart: () => void; onDragEnd: () => void }

interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export default function ChatPanel({ title, dragProps, notesContext }: { title: string; dragProps?: DragProps; notesContext?: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return

    const userMessage: ChatMessage = { role: 'user', content: input }
    const updatedMessages = [...messages, userMessage]
    const systemMessage: ChatMessage[] = notesContext?.trim()
      ? [{ role: 'system', content: `Du hilfst dem Nutzer beim Lernen. Hier sind seine aktuellen Notizen:\n\n${notesContext}` }]
      : []
    const messagesWithContext = [...systemMessage, ...updatedMessages]
    setMessages(updatedMessages)
    setInput('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: messagesWithContext }),
      })

      if (!response.ok) throw new Error('Network response was not ok')

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()

      setMessages((prev) => [...prev, { role: 'assistant', content: '' }])

      while (true) {
        const { done, value } = await reader!.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })

        for (const line of chunk.split('\n')) {
          if (!line.trim()) continue
          try {
            const obj = JSON.parse(line)
            if (obj.message?.content) {
              setMessages((prev) => {
                const updated = [...prev]
                updated[updated.length - 1] = {
                  role: 'assistant',
                  content: updated[updated.length - 1].content + obj.message.content,
                }
                return updated
              })
            }
          } catch { /* partial chunk */ }
        }
      }
    } catch (error) {
      console.error('Chat error:', error)
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Fehler beim Senden.' }])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-full bg-stone-900 text-neutral-100">
      <div
        {...dragProps}
        className="p-2 border-b border-neutral-700 flex items-center justify-between cursor-grab"
      >
        <span className="text-sm font-semibold">{title}</span>
        {notesContext?.trim() && (
          <span className="text-xs text-emerald-500 bg-emerald-950/50 px-2 py-0.5 rounded">Notizen aktiv</span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`p-2 rounded-lg max-w-[75%] text-sm ${
              msg.role === 'user' ? 'bg-stone-700 ml-auto' : 'bg-stone-800'
            }`}
          >
            {msg.content}
          </div>
        ))}
        {isLoading && messages[messages.length - 1]?.role !== 'assistant' && (
          <div className="p-2 rounded-lg max-w-[75%] bg-stone-800 flex items-center space-x-1">
            <span className="text-xs text-stone-300 animate-bounce">.</span>
            <span className="text-xs text-stone-300 animate-bounce animation-delay-100">.</span>
            <span className="text-xs text-stone-300 animate-bounce animation-delay-200">.</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-2 border-t border-neutral-700 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
          placeholder="Nachricht eingeben..."
          disabled={isLoading}
          className="flex-1 p-2 rounded-lg bg-stone-800 text-neutral-100 focus:outline-none text-sm"
        />
        <button
          onClick={sendMessage}
          disabled={isLoading || !input.trim()}
          className="px-3 py-2 rounded-lg bg-stone-700 hover:bg-stone-600 disabled:opacity-40 disabled:cursor-not-allowed text-sm transition-colors"
        >
          Senden
        </button>
      </div>
    </div>
  )
}
