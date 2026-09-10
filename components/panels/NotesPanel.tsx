'use client'

import { useEffect, useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'

type DragProps = { draggable: true; onDragStart: () => void; onDragEnd: () => void }

const btn = (active: boolean) =>
  `px-2 py-1.5 text-xs rounded transition-colors ${
    active
      ? 'bg-stone-600 text-white'
      : 'text-neutral-400 hover:text-white hover:bg-stone-700'
  }`

export default function NotesPanel({ title, dragProps, onContentChange }: { title: string; dragProps?: DragProps; onContentChange?: (text: string) => void }) {
  const [saveHint, setSaveHint] = useState(false)

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        bulletList: { HTMLAttributes: { class: 'list-disc list-inside' } },
        orderedList: { HTMLAttributes: { class: 'list-decimal list-inside' } },
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
    ],
    content: '',
    onUpdate: ({ editor }) => {
      const html = editor.getHTML()
      saveContent(html)
      onContentChange?.(editor.getText())
    },
  })

  const panelId = `notes-panel-${Math.random().toString(36).substring(7)}`

  useEffect(() => {
    const savedContent = localStorage.getItem(`notes-content-${panelId}`)
    if (savedContent) {
      editor?.commands.setContent(savedContent)
    }
  }, [editor, panelId])

  const saveContent = (content: string) => {
    localStorage.setItem(`notes-content-${panelId}`, content)
    setSaveHint(true)
    setTimeout(() => setSaveHint(false), 1500)
  }

  return (
    <div className="flex flex-col h-full bg-stone-900">
      <div
        {...(dragProps ?? {})}
        className="px-3 py-2 border-b border-neutral-700 text-xs font-medium text-neutral-400 uppercase tracking-wider shrink-0 cursor-grab active:cursor-grabbing flex items-center justify-between"
      >
        <span>{title}</span>
        {saveHint && <span className="text-green-400 normal-case">Gespeichert</span>}
      </div>

      <div className="flex items-center gap-0.5 px-2 py-1.5 border-b border-neutral-700 flex-wrap shrink-0">
        <button onClick={() => editor?.chain().focus().toggleBold().run()} className={btn(!!editor?.isActive('bold'))}>
          <strong>B</strong>
        </button>
        <button onClick={() => editor?.chain().focus().toggleItalic().run()} className={btn(!!editor?.isActive('italic'))}>
          <em>I</em>
        </button>
        <button onClick={() => editor?.chain().focus().toggleUnderline().run()} className={btn(!!editor?.isActive('underline'))}>
          <span className="underline">U</span>
        </button>
        <button onClick={() => editor?.chain().focus().toggleStrike().run()} className={btn(!!editor?.isActive('strike'))}>
          <span className="line-through">S</span>
        </button>

        <div className="w-px h-4 bg-neutral-700 mx-1" />

        <button onClick={() => editor?.chain().focus().toggleBulletList().run()} className={btn(!!editor?.isActive('bulletList'))}>
          •—
        </button>
        <button onClick={() => editor?.chain().focus().toggleOrderedList().run()} className={btn(!!editor?.isActive('orderedList'))}>
          1.
        </button>

        <div className="w-px h-4 bg-neutral-700 mx-1" />

        <button onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()} className={btn(!!editor?.isActive('heading', { level: 1 }))}>
          H1
        </button>
        <button onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()} className={btn(!!editor?.isActive('heading', { level: 2 }))}>
          H2
        </button>
        <button onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()} className={btn(!!editor?.isActive('heading', { level: 3 }))}>
          H3
        </button>
      </div>

      <EditorContent
        className="flex-1 overflow-y-auto text-neutral-200 text-sm p-3 outline-none [&_.ProseMirror]:outline-none [&_.ProseMirror]:h-full [&_.ProseMirror_h1]:text-xl [&_.ProseMirror_h1]:font-bold [&_.ProseMirror_h1]:mb-1 [&_.ProseMirror_h2]:text-base [&_.ProseMirror_h2]:font-semibold [&_.ProseMirror_h2]:mb-1 [&_.ProseMirror_h3]:text-sm [&_.ProseMirror_h3]:font-semibold [&_.ProseMirror_p]:mb-1"
        editor={editor}
      />
    </div>
  )
}
