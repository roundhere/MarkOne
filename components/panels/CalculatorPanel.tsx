'use client'
import { useState } from 'react'

type DragProps = { draggable: true; onDragStart: () => void; onDragEnd: () => void }

export default function CalculatorPanel({ title, dragProps }: { title: string; dragProps?: DragProps }) {
  const [display, setDisplay] = useState('0')
  const [expression, setExpression] = useState('')

  const handleButton = (val: string) => {
    if (val === 'C') {
      setDisplay('0')
      setExpression('')
      return
    }
    if (val === '=') {
      try {
        // eslint-disable-next-line no-eval
        const result = Function('"use strict"; return (' + expression + ')')()
        setDisplay(String(result))
        setExpression('')
      } catch {
        setDisplay('Fehler')
        setExpression('')
      }
      return
    }
    if (val === 'x') {
      const next = expression.slice(0, -1)
      setExpression(next)
      setDisplay(next || '0')
      return
    }
    const next = expression + val
    setExpression(next)
    setDisplay(next)
  }

  const buttons = [
    ['C', '(', ')', 'x'],
    ['7', '8', '9', '/'],
    ['4', '5', '6', '*'],
    ['1', '2', '3', '-'],
    ['0', '.', '=', '+'],
  ]

  return (
    <div className="flex flex-col h-full bg-stone-900">
      <div {...(dragProps ?? {})} className="px-3 py-2 border-b border-neutral-700 text-xs font-medium text-neutral-400 uppercase tracking-wider shrink-0 cursor-grab active:cursor-grabbing">
        {title}
      </div>
      <div className="flex-1 flex flex-col p-2 gap-1.5 overflow-auto min-h-0">
        <div className="bg-stone-800 rounded p-3 text-right text-neutral-100 text-lg font-mono break-all min-h-[2.5rem]">
          {display}
        </div>
        <div className="grid grid-cols-4 gap-1 flex-1">
          {buttons.flat().map((btn, i) => (
            <button
              key={i}
              onClick={() => handleButton(btn)}
              className={`rounded text-sm font-mono py-1.5 transition-colors ${
                btn === '='
                  ? 'bg-blue-600 hover:bg-blue-500 text-white'
                  : btn === 'C'
                  ? 'bg-red-900/50 hover:bg-red-800/50 text-red-300'
                  : ['+', '-', '*', '/'].includes(btn)
                  ? 'bg-stone-600 hover:bg-stone-500 text-neutral-100'
                  : 'bg-stone-700 hover:bg-stone-600 text-neutral-200'
              }`}
            >
              {btn}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
