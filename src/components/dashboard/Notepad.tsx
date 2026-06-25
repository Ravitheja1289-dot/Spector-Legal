'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { useEffect, useState, useCallback, useRef } from 'react';
import { createClient } from '@/utils/supabase/client';
import { Save, Download, FileText, Loader2, Check } from 'lucide-react';
import { toast } from 'sonner';
import { saveNotepadContent } from '@/app/dashboard/matters/actions';

export default function Notepad({ matterId }: { matterId: string }) {
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const supabase = createClient();
  const saveTimeoutRef = useRef<NodeJS.Timeout>(null);
  
  // Create editor
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: 'Start writing notes...',
      }),
    ],
    content: '',
    editorProps: {
      attributes: {
        class: 'prose prose-invert prose-sm sm:prose-base focus:outline-none max-w-none min-h-[400px]',
      },
    },
  });

  // Fetch initial content
  const loadContent = useCallback(async () => {
    if (!matterId || !editor) return;
    
    const { data, error } = await supabase
      .from('matters')
      .select('notepad_content')
      .eq('id', matterId)
      .single();
      
    if (!error && data?.notepad_content) {
      editor.commands.setContent(data.notepad_content);
    }
  }, [matterId, editor, supabase]);

  useEffect(() => {
    loadContent();

    // Listen for sync events from other Notepad instances
    const handleSync = () => loadContent();
    window.addEventListener(`notes-updated-${matterId}`, handleSync);
    
    return () => {
      window.removeEventListener(`notes-updated-${matterId}`, handleSync);
    };
  }, [loadContent, matterId]);

  const handleSave = async () => {
    if (!matterId || !editor) return;
    
    setIsSaving(true);
    try {
      await saveNotepadContent(matterId, editor.getHTML());
      toast.success('Notes saved securely');
      window.dispatchEvent(new Event(`notes-updated-${matterId}`));
    } catch (error) {
      console.error('Error saving notepad:', error);
      toast.error('Failed to save notes');
    } finally {
      setIsSaving(false);
    }
  };
  const exportPDF = async () => {
    if (!editor) return;
    setIsExporting(true);
    try {
      const html2pdf = (await import('html2pdf.js')).default;
      const content = document.createElement('div');
      content.innerHTML = editor.getHTML();
      content.className = 'p-8 prose text-black'; // Add padding and styling for PDF
      
      const opt: any = {
        margin: 1,
        filename: 'notes.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
      };
      
      await html2pdf().set(opt).from(content).save();
      toast.success('Exported to PDF');
    } catch (err) {
      console.error(err);
      toast.error('Failed to export PDF');
    } finally {
      setIsExporting(false);
    }
  };

  const exportDOCX = async () => {
    if (!editor) return;
    setIsExporting(true);
    try {
      const response = await fetch('/api/export-docx', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ html: editor.getHTML() })
      });
      
      if (!response.ok) throw new Error('Export failed');
      
      const blob = await response.blob();
      const saveAs = (await import('file-saver')).saveAs;
      saveAs(blob, 'notes.docx');
      toast.success('Exported to DOCX');
    } catch (err) {
      console.error(err);
      toast.error('Failed to export DOCX');
    } finally {
      setIsExporting(false);
    }
  };

  if (!editor) return <div className="animate-pulse bg-[#111] h-[500px] rounded-xl"></div>;

  return (
    <div className="bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl overflow-hidden shadow-xl flex flex-col h-full">
      {/* Toolbar */}
      <div className="p-3 border-b border-[#1F1F1F] bg-[#050505] flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-[#A1A1AA]" />
          <h2 className="text-[13px] font-semibold text-white uppercase tracking-wider">Notepad</h2>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="px-3 py-1.5 text-xs font-medium bg-[#F97316]/10 text-[#F97316] hover:bg-[#F97316]/20 border border-[#F97316]/20 rounded-md transition-colors flex items-center gap-1.5 disabled:opacity-50"
            >
              {isSaving ? (
                <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving</>
              ) : (
                <><Save className="w-3.5 h-3.5" /> Save</>
              )}
            </button>
          </div>
          
          <div className="flex items-center gap-2 border-l border-[#1F1F1F] pl-3">
            <button
              onClick={exportPDF}
              disabled={isExporting}
              className="px-2.5 py-1.5 text-xs font-medium bg-[#1F1F1F] hover:bg-[#27272A] text-white rounded-md transition-colors flex items-center gap-1 disabled:opacity-50"
            >
              <Download className="w-3 h-3" /> PDF
            </button>
            <button
              onClick={exportDOCX}
              disabled={isExporting}
              className="px-2.5 py-1.5 text-xs font-medium bg-[#1F1F1F] hover:bg-[#27272A] text-white rounded-md transition-colors flex items-center gap-1 disabled:opacity-50"
            >
              <Download className="w-3 h-3" /> DOCX
            </button>
          </div>
        </div>
      </div>
      
      {/* Editor Content */}
      <div className="p-6 flex-1 overflow-y-auto bg-[#0A0A0A] custom-scrollbar">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
