import { useEffect, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import LinkExt from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Table from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import { PickerModal } from './Media.jsx';

/* Defined outside the editor so buttons keep their identity between renders. */
const B = ({ label, run, on }) => <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={run} aria-pressed={!!on} className={`rounded-md px-2 py-1 text-xs font-semibold ${on ? 'bg-forest text-white' : 'hover:bg-mint'}`}>{label}</button>;

export default function RichText({ value = '', onChange }) {
  const [picker, setPicker] = useState(false);
  const [, redraw] = useState(0);
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [2, 3, 4] } }), LinkExt.configure({ openOnClick: false, HTMLAttributes: { target: null, rel: null } }), Image, Table, TableRow, TableHeader, TableCell],
    content: value,
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? '' : e.getHTML()),
    onTransaction: () => redraw((n) => n + 1),
  });
  useEffect(() => { if (editor && value !== editor.getHTML() && !editor.isFocused) editor.commands.setContent(value || '', false); }, [value, editor]);
  if (!editor) return null;
  const c = () => editor.chain().focus();
  const link = () => {
    const url = window.prompt('Link URL (use /page for internal links). Leave empty to remove.', editor.getAttributes('link').href || '');
    if (url === null) return;
    if (!url) c().extendMarkRange('link').unsetLink().run();
    else c().extendMarkRange('link').setLink({ href: url }).run();
  };
  return (
    <div className="rounded-xl border border-forest/15">
      <div className="flex flex-wrap gap-1 border-b border-forest/10 bg-paper p-2" role="toolbar" aria-label="Formatting">
        {[2, 3].map((level) => <B key={level} label={`H${level}`} on={editor.isActive('heading', { level })} run={() => c().toggleHeading({ level }).run()} />)}
        <B label="Bold" on={editor.isActive('bold')} run={() => c().toggleBold().run()} />
        <B label="Italic" on={editor.isActive('italic')} run={() => c().toggleItalic().run()} />
        <B label="• List" on={editor.isActive('bulletList')} run={() => c().toggleBulletList().run()} />
        <B label="1. List" on={editor.isActive('orderedList')} run={() => c().toggleOrderedList().run()} />
        <B label="Quote" on={editor.isActive('blockquote')} run={() => c().toggleBlockquote().run()} />
        <B label="Code" on={editor.isActive('codeBlock')} run={() => c().toggleCodeBlock().run()} />
        <B label="Link" on={editor.isActive('link')} run={link} />
        <B label="Image" run={() => setPicker(true)} />
        <B label="Table" run={() => c().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} />
        {editor.isActive('table') && <><B label="+ Row" run={() => c().addRowAfter().run()} /><B label="+ Col" run={() => c().addColumnAfter().run()} /><B label="− Row" run={() => c().deleteRow().run()} /><B label="− Col" run={() => c().deleteColumn().run()} /><B label="Delete table" run={() => c().deleteTable().run()} /></>}
        <B label="Undo" run={() => c().undo().run()} />
        <B label="Redo" run={() => c().redo().run()} />
      </div>
      <EditorContent editor={editor} className="prose-js max-h-[32rem] overflow-y-auto px-4 text-sm" />
      {picker && <PickerModal onClose={() => setPicker(false)} onSelect={(m) => c().setImage({ src: m.url, alt: m.alt }).run()} />}
    </div>
  );
}
