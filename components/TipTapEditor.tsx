'use client'

import { useEffect, useRef, useState } from 'react'
import { useEditor, EditorContent, type Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Highlight from '@tiptap/extension-highlight'
import Link from '@tiptap/extension-link'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import Placeholder from '@tiptap/extension-placeholder'
import { TextStyle } from '@tiptap/extension-text-style'
import { Color } from '@tiptap/extension-color'
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Highlighter,
  List,
  ListOrdered,
  Heading3,
  Quote,
  Link2,
  AlignLeft,
  AlignCenter,
  Undo2,
  Redo2,
  Sparkles,
  Eraser,
} from 'lucide-react'
import { autoStyleHtml, autoStylePlainText, clearHighlights } from '@/lib/autoStyle'

interface TipTapEditorProps {
  value: string
  onChange: (html: string) => void
  placeholder?: string
  minHeight?: number
  autoStyleOnPaste?: boolean
  label?: string
  hint?: string
}

export default function TipTapEditor({
  value,
  onChange,
  placeholder = 'Write or paste content — auto-styling highlights SEO metrics & keywords in the portfolio theme…',
  minHeight = 140,
  autoStyleOnPaste = true,
  label,
  hint,
}: TipTapEditorProps) {
  const [autoMode, setAutoMode] = useState(autoStyleOnPaste)
  const [flashMsg, setFlashMsg] = useState<string | null>(null)
  const autoModeRef = useRef(autoMode)
  const editorRef = useRef<Editor | null>(null)

  useEffect(() => {
    autoModeRef.current = autoMode
  }, [autoMode])

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
      }),
      Underline,
      TextStyle,
      Color,
      Highlight.configure({ multicolor: false }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: { target: '_blank', rel: 'noopener noreferrer' },
      }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Placeholder.configure({ placeholder }),
    ],
    content: value || '<p></p>',
    editorProps: {
      attributes: {
        class: 'vn-prose tiptap-surface',
        style: `min-height:${minHeight}px`,
      },
      handlePaste(view, event) {
        if (!autoModeRef.current) return false
        const htmlClip = event.clipboardData?.getData('text/html')
        const plainClip = event.clipboardData?.getData('text/plain')
        if (!plainClip && !htmlClip) return false

        const styled = htmlClip ? autoStyleHtml(htmlClip) : autoStylePlainText(plainClip || '')
        const activeEditor = editorRef.current
        if (!activeEditor) return false

        event.preventDefault()
        const { from, to } = view.state.selection
        activeEditor.chain().focus().deleteRange({ from, to }).insertContent(styled).run()
        setFlashMsg('Auto-styled pasted content')
        setTimeout(() => setFlashMsg(null), 1800)
        return true
      },
    },
    onUpdate({ editor: ed }) {
      onChange(ed.getHTML())
    },
  })

  // Keep editorRef and editor content in sync when parent switches edited item
  useEffect(() => {
    editorRef.current = editor
  }, [editor])

  useEffect(() => {
    if (!editor) return
    const current = editor.getHTML()
    const next = value || '<p></p>'
    if (current !== next && !editor.isFocused) {
      editor.commands.setContent(next, { emitUpdate: false })
    }
  }, [value, editor])

  if (!editor) {
    return (
      <div className="tiptap-wrap">
        {label && <label className="adm-label">{label}</label>}
        <div className="tiptap-loading" style={{ minHeight }}>
          Loading rich editor…
        </div>
      </div>
    )
  }

  const runAutoStyle = () => {
    const styled = autoStyleHtml(editor.getHTML())
    editor.commands.setContent(styled, { emitUpdate: true })
    onChange(styled)
    setFlashMsg('Applied portfolio theme styling ✨')
    setTimeout(() => setFlashMsg(null), 2000)
  }

  const stripMarks = () => {
    const cleaned = clearHighlights(editor.getHTML())
    editor.commands.setContent(cleaned, { emitUpdate: true })
    onChange(cleaned)
    setFlashMsg('Cleared highlights')
    setTimeout(() => setFlashMsg(null), 1600)
  }

  const setLink = () => {
    const previousUrl = editor.getAttributes('link').href || ''
    const url = window.prompt('Enter link URL (https:// or mailto:):', previousUrl)
    if (url === null) return
    if (url.trim() === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url.trim() }).run()
  }

  return (
    <div className="tiptap-wrap">
      {(label || hint) && (
        <div className="tiptap-head">
          {label && <label className="adm-label">{label}</label>}
          {hint && <span className="tiptap-hint">{hint}</span>}
        </div>
      )}

      <div className="tiptap-box">
        <div className="tiptap-toolbar" role="toolbar" aria-label="Rich text formatting">
          <button
            type="button"
            className={editor.isActive('bold') ? 'active' : ''}
            onClick={() => editor.chain().focus().toggleBold().run()}
            title="Bold"
          >
            <Bold size={15} />
          </button>
          <button
            type="button"
            className={editor.isActive('italic') ? 'active' : ''}
            onClick={() => editor.chain().focus().toggleItalic().run()}
            title="Italic"
          >
            <Italic size={15} />
          </button>
          <button
            type="button"
            className={editor.isActive('underline') ? 'active' : ''}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            title="Underline"
          >
            <UnderlineIcon size={15} />
          </button>
          <button
            type="button"
            className={editor.isActive('highlight') ? 'active mint' : 'mint'}
            onClick={() => editor.chain().focus().toggleHighlight().run()}
            title="Theme Mint Highlight"
          >
            <Highlighter size={15} />
          </button>

          <span className="tb-sep" />

          <button
            type="button"
            className={editor.isActive('heading', { level: 3 }) ? 'active' : ''}
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            title="Subheading"
          >
            <Heading3 size={15} />
          </button>
          <button
            type="button"
            className={editor.isActive('bulletList') ? 'active' : ''}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            title="Bullet List"
          >
            <List size={15} />
          </button>
          <button
            type="button"
            className={editor.isActive('orderedList') ? 'active' : ''}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            title="Numbered List"
          >
            <ListOrdered size={15} />
          </button>
          <button
            type="button"
            className={editor.isActive('blockquote') ? 'active' : ''}
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            title="Quote"
          >
            <Quote size={15} />
          </button>
          <button
            type="button"
            className={editor.isActive('link') ? 'active' : ''}
            onClick={setLink}
            title="Add / Edit Link"
          >
            <Link2 size={15} />
          </button>

          <span className="tb-sep" />

          <button
            type="button"
            className={editor.isActive({ textAlign: 'left' }) ? 'active' : ''}
            onClick={() => editor.chain().focus().setTextAlign('left').run()}
            title="Align Left"
          >
            <AlignLeft size={15} />
          </button>
          <button
            type="button"
            className={editor.isActive({ textAlign: 'center' }) ? 'active' : ''}
            onClick={() => editor.chain().focus().setTextAlign('center').run()}
            title="Align Center"
          >
            <AlignCenter size={15} />
          </button>

          <span className="tb-sep" />

          <button
            type="button"
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().undo()}
            title="Undo"
          >
            <Undo2 size={15} />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().redo()}
            title="Redo"
          >
            <Redo2 size={15} />
          </button>

          <div className="tb-right">
            <button
              type="button"
              className="tb-magic"
              onClick={runAutoStyle}
              title="Auto-highlight SEO keywords, metrics, headings & bullets in portfolio theme"
            >
              <Sparkles size={14} /> Auto-Style
            </button>
            <button
              type="button"
              className="tb-ghost"
              onClick={stripMarks}
              title="Clear mint highlights"
            >
              <Eraser size={14} />
            </button>
            <label className="tb-toggle" title="Automatically style pasted text to match theme">
              <input
                type="checkbox"
                checked={autoMode}
                onChange={(e) => setAutoMode(e.target.checked)}
              />
              <span>Auto paste</span>
            </label>
          </div>
        </div>

        <EditorContent editor={editor} />

        {flashMsg && <div className="tiptap-toast">{flashMsg}</div>}
      </div>
    </div>
  )
}
