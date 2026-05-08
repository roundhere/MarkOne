'use client'

import { useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'

type DragProps = { draggable: true; onDragStart: () => void; onDragEnd: () => void }

export default function NotesPanel({ title, dragProps }: { title: string; dragProps?: DragProps }) {
  const [content, setContent] = useState('')

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        bulletList: {
          HTMLAttributes: {
            class: 'list-disc list-inside'
          }
        },
        heading: {
          levels: [1, 2]
        }
      }),
    ],
    content: content,
    onUpdate: ({ editor }) => {
      setContent(editor.getHTML())
    }
  })

  return (
    <div className="flex flex-col h-full">
      <div {...(dragProps ?? {})} className="px-3 py-2 border-b border-neutral-700 text-xs font-medium text-neutral-400 uppercase tracking-wider shrink-0 cursor-grab active:cursor-grabbing">
        {title}
      </div>
      <div className="flex flex-col flex-1">
        <div className="flex border-b border-neutral-700">
          <button
            onClick={() => editor?.chain().focus().toggleBold().run()}
            disabled={!editor?.can().chain().focus().toggleBold().run()}
            className="p-2 text-neutral-400 hover:text-white transition-colors"
          >
            <span className="font-bold">B</span>
          </button>
          <button
            onClick={() => editor?.chain().focus().toggleItalic().run()}
            disabled={!editor?.can().chain().focus().toggleItalic().run()}
            className="p-2 text-neutral-400 hover:text-white transition-colors"
          >
            <span className="italic">I</span>
          </button>
          <button
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
            disabled={!editor?.can().chain().focus().toggleBulletList().run()}
            className="p-2 text-neutral-400 hover:text-white transition-colors"
          >
            <span className="list-disc">•</span>
          </button>
          <button
            onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
            disabled={!editor?.can().chain().focus().toggleHeading({ level: 1 }).run()}
            className="p-2 text-neutral-400 hover:text-white transition-colors"
          >
            <span className="font-bold">H1</span>
          </button>
          <button
            onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
            disabled={!editor?.can().chain().focus().toggleHeading({ level: 2 }).run()}
            className="p-2 text-neutral-400 hover:text-white transition-colors"
          >
            <span className="font-bold">H2</span>
          </button>
        </div>
        <EditorContent
          className="flex-1 bg-transparent text-neutral-200 text-sm p-3 resize-none outline-none placeholder-neutral-600 font-mono"
          editor={editor}
        />
      </div>
    </div>
  )
}
