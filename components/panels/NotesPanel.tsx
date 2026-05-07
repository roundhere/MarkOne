'use client'

import { useState, useEffect } from 'react'
import { useEditor, StarterKit, Bold, Italic, BulletList, Heading } from '@tiptap/react'
import { EditorContent } from '@tiptap/react'

export default function NotesPanel({ title }: { title: string }) {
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
      Bold,
      Italic,
      BulletList,
    ],
    content: content,
    onUpdate: ({ editor }) => {
      setContent(editor.getHTML())
    }
  })

  useEffect(() => {
    if (editor) {
      editor.commands.setContent(content)
    }
  }, [content, editor])

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 border-b border-neutral-700 text-xs font-medium text-neutral-400 uppercase tracking-wider shrink-0">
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
          placeholder="Notizen eingeben..."
          editor={editor}
        />
      </div>
    </div>
  )
}
