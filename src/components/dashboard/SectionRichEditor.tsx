'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Bold, Italic, List, ListOrdered, Check } from 'lucide-react';
import { ensureHtmlContent } from '@/utils/courtDocument';

interface SectionRichEditorProps {
  initialContent: string;
  onSave: (html: string) => void;
  onCancel: () => void;
}

export default function SectionRichEditor({
  initialContent,
  onSave,
  onCancel,
}: SectionRichEditorProps) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [StarterKit],
    content: ensureHtmlContent(initialContent),
    editorProps: {
      attributes: {
        class:
          'focus:outline-none min-h-[120px] font-serif text-[12pt] leading-[1.5] text-black prose prose-sm max-w-none',
      },
    },
  });

  if (!editor) {
    return (
      <div className="min-h-[120px] rounded-md border border-zinc-300 bg-zinc-50 p-3 text-xs text-zinc-500">
        Loading editor...
      </div>
    );
  }

  return (
    <div className="rounded-lg border-2 border-primary/60 bg-white shadow-sm overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 bg-zinc-100 px-3 py-1.5 text-zinc-800">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={`p-1.5 rounded hover:bg-zinc-200 transition-colors ${
              editor.isActive('bold') ? 'bg-zinc-300 text-black' : 'text-zinc-700'
            }`}
            title="Bold"
          >
            <Bold className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={`p-1.5 rounded hover:bg-zinc-200 transition-colors ${
              editor.isActive('italic') ? 'bg-zinc-300 text-black' : 'text-zinc-700'
            }`}
            title="Italic"
          >
            <Italic className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={`p-1.5 rounded hover:bg-zinc-200 transition-colors ${
              editor.isActive('bulletList') ? 'bg-zinc-300 text-black' : 'text-zinc-700'
            }`}
            title="Bullet List"
          >
            <List className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className={`p-1.5 rounded hover:bg-zinc-200 transition-colors ${
              editor.isActive('orderedList') ? 'bg-zinc-300 text-black' : 'text-zinc-700'
            }`}
            title="Numbered List"
          >
            <ListOrdered className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-2.5 py-1 text-xs font-medium text-zinc-600 hover:text-zinc-900 rounded hover:bg-zinc-200 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave(editor.getHTML())}
            className="px-2.5 py-1 text-xs font-medium bg-zinc-900 text-white rounded hover:bg-zinc-800 transition-colors flex items-center gap-1"
          >
            <Check className="w-3.5 h-3.5" />
            Done Editing
          </button>
        </div>
      </div>
      <div className="p-3 bg-white text-black">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
