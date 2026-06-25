'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, ChevronRight, FileText, Download, Save, Edit3, Loader2, PenTool, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/utils/supabase/client';
import { toast } from 'sonner';

export default function TemplateWizard({ template, matters }: { template: any, matters: any[] }) {
  const router = useRouter();
  const supabase = createClient();
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [context, setContext] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedDraft, setGeneratedDraft] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  
  const [selectedMatter, setSelectedMatter] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const variables = template.template_schema?.variables || [];

  const handleVariableChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setGeneratedDraft('');
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${apiUrl}/api/v1/generate-document`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          template_content: template.template_content,
          system_prompt: template.system_prompt || "You are an expert legal drafter.",
          variables: formData,
          context: context
        })
      });

      if (!res.ok) throw new Error('Generation failed');
      const data = await res.json();
      setGeneratedDraft(data.draft);
    } catch (error) {
      console.error(error);
      toast.error('Error generating document. Please check the backend connection.');
    } finally {
      setIsGenerating(false);
    }
  };

  const exportDocx = () => {
    const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Export HTML To Doc</title></head><body>";
    const footer = "</body></html>";
    const sourceHTML = header + `<div style="font-family: 'Times New Roman', serif; font-size: 12pt; white-space: pre-wrap;">${generatedDraft || livePreview}</div>` + footer;
    
    const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
    const fileDownload = document.createElement("a");
    document.body.appendChild(fileDownload);
    fileDownload.href = source;
    fileDownload.download = `${template.name.replace(/\\s+/g, '_')}.doc`;
    fileDownload.click();
    document.body.removeChild(fileDownload);
  };

  const exportPdf = () => {
    window.print();
  };

  const saveToMatter = async () => {
    if (!selectedMatter) {
      toast.error('Please select a matter first.');
      return;
    }
    setIsSaving(true);
    try {
      const filename = `${template.name} - ${new Date().toISOString().split('T')[0]}.txt`;
      const finalContent = generatedDraft || livePreview;
      const blob = new Blob([finalContent], { type: 'text/plain' });
      const matter = matters.find(m => m.id === selectedMatter);
      const orgId = matter?.organization_id || 'unknown-org';
      const storagePath = `${orgId}/${Date.now()}_${filename}`;
      
      const { error: uploadError } = await supabase.storage
        .from('matter-documents')
        .upload(storagePath, blob);
        
      if (uploadError) throw uploadError;

      const { error: dbError } = await supabase.from('documents').insert({
        matter_id: selectedMatter,
        filename,
        storage_path: storagePath,
        mime_type: 'text/plain',
        status: 'processed'
      });

      if (dbError) throw dbError;

      toast.success('Document saved to matter successfully!');
      router.push(`/dashboard/matters/${selectedMatter}`);
    } catch (error) {
      console.error(error);
      toast.error('Failed to save document.');
    } finally {
      setIsSaving(false);
    }
  };

  // Live preview replaces {{var}} with typed text
  const livePreview = useMemo(() => {
    if (generatedDraft && !isEditing) return generatedDraft;
    let preview = template.template_content || '';
    variables.forEach((v: any) => {
      const val = formData[v.name];
      if (val) {
        preview = preview.replace(new RegExp(`\\{\\{${v.name}\\}\\}`, 'g'), val);
      }
    });
    return preview;
  }, [template.template_content, formData, variables, generatedDraft, isEditing]);

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] animate-in fade-in duration-500 pb-10">
      <div className="mb-4 flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/document-studio" className="p-2 bg-[#18181B] hover:bg-[#27272A] border border-[#27272A] rounded-lg text-[#A1A1AA] hover:text-white transition-colors shrink-0">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-white tracking-tight truncate">{template.name}</h1>
            <p className="text-[#A1A1AA] text-xs uppercase tracking-wider font-medium">{template.category || 'Template Generator'}</p>
          </div>
        </div>
        
        {/* Actions Header */}
        <div className="flex items-center gap-3 overflow-x-auto pb-2 md:pb-0">
          <select 
            value={selectedMatter} 
            onChange={(e) => setSelectedMatter(e.target.value)}
            className="bg-[#18181B] border border-[#27272A] text-sm text-[#E4E4E7] rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#F97316]/50 shrink-0"
          >
            <option value="">Save To Matter...</option>
            {matters.map((m: any) => (
              <option key={m.id} value={m.id}>{m.title}</option>
            ))}
          </select>
          <button 
            onClick={saveToMatter}
            disabled={isSaving || !selectedMatter}
            className="px-4 py-2.5 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-500/50 disabled:cursor-not-allowed text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2 shadow-sm shrink-0"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save
          </button>
          <div className="w-px h-6 bg-[#27272A] mx-1 shrink-0 hidden md:block"></div>
          <button 
            onClick={exportDocx}
            className="px-4 py-2.5 bg-[#18181B] border border-[#27272A] text-[#E4E4E7] hover:bg-[#27272A] rounded-lg text-sm font-medium transition-colors flex items-center gap-2 shrink-0"
          >
            <Download className="w-4 h-4" /> DOCX
          </button>
          <button 
            onClick={exportPdf}
            className="px-4 py-2.5 bg-[#18181B] border border-[#27272A] text-[#E4E4E7] hover:bg-[#27272A] rounded-lg text-sm font-medium transition-colors flex items-center gap-2 shrink-0"
          >
            <FileText className="w-4 h-4" /> PDF
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row flex-1 gap-6 overflow-hidden">
        
        {/* LEFT PANEL: Form */}
        <div className="w-full lg:w-5/12 h-full bg-[#0A0A0A] border border-[#1F1F1F] rounded-xl flex flex-col overflow-hidden shadow-xl print:hidden shrink-0">
          <div className="p-4 border-b border-[#1F1F1F] bg-[#050505]">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2 uppercase tracking-wide">
              <PenTool className="w-4 h-4 text-[#F97316]" />
              Dynamic Input Form
            </h2>
          </div>
          
          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            <div className="space-y-4">
              {variables.map((v: any, i: number) => (
                <div key={i} className="space-y-1.5">
                  <label className="text-[13px] font-medium text-[#E4E4E7] flex items-center justify-between">
                    <span className="capitalize">{v.name.replace(/_/g, ' ')} {v.required && <span className="text-red-500">*</span>}</span>
                  </label>
                  <input 
                    type="text" 
                    value={formData[v.name] || ''}
                    onChange={(e) => handleVariableChange(v.name, e.target.value)}
                    placeholder={`Enter ${v.name.replace(/_/g, ' ')}`}
                    className="w-full bg-[#18181B] border border-[#27272A] text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-[#F97316]/50 focus:ring-1 focus:ring-[#F97316]/50 transition-all text-sm placeholder-[#71717A]"
                  />
                </div>
              ))}
            </div>

            <div className="pt-6 border-t border-[#1F1F1F]">
              <label className="text-[13px] font-medium text-[#E4E4E7] mb-2 block flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#F97316]" /> Additional Context
              </label>
              <textarea 
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder="Example: Generate tenant-friendly language. Include late payment clause."
                className="w-full h-32 bg-[#18181B] border border-[#27272A] text-white rounded-lg p-4 focus:outline-none focus:border-[#F97316]/50 focus:ring-1 focus:ring-[#F97316]/50 transition-all text-sm resize-none placeholder-[#71717A]"
              ></textarea>
            </div>
          </div>

          <div className="p-4 border-t border-[#1F1F1F] bg-[#050505]">
            <button 
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full py-3 bg-gradient-to-r from-[#F97316] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] disabled:opacity-50 text-white rounded-lg font-semibold transition-all shadow-[0_0_20px_rgba(249,115,22,0.3)] flex items-center justify-center gap-2"
            >
              {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />} 
              {isGenerating ? 'Drafting...' : 'Generate Draft'}
            </button>
          </div>
        </div>

        {/* RIGHT PANEL: Live Preview */}
        <div className="w-full lg:w-7/12 bg-[#E4E4E7] rounded-xl flex flex-col overflow-hidden shadow-2xl relative border border-[#333333] print:w-full print:h-auto print:overflow-visible print:border-none print:bg-white print:shadow-none">
          {/* Top Bar for Preview */}
          <div className="h-12 bg-[#F4F4F5] border-b border-[#D4D4D8] flex items-center justify-between px-4 shrink-0 print:hidden">
            <span className="text-xs font-semibold text-[#52525B] uppercase tracking-wider">Live Document Preview</span>
            {generatedDraft && (
              <button 
                onClick={() => setIsEditing(!isEditing)}
                className={`text-xs font-medium px-3 py-1.5 rounded-md transition-colors ${isEditing ? 'bg-[#F97316] text-white' : 'bg-white border border-[#D4D4D8] text-[#52525B] hover:bg-[#E4E4E7]'}`}
              >
                {isEditing ? 'Done Editing' : 'Edit Draft'}
              </button>
            )}
          </div>
          
          {/* Paper Area */}
          <div className="flex-1 overflow-y-auto p-8 lg:p-12 print:p-0 print:overflow-visible flex justify-center bg-[#E4E4E7] print:bg-white">
            <div className="bg-white w-full max-w-[816px] min-h-[1056px] shadow-lg print:shadow-none p-12 print:p-0 relative">
              {isGenerating && (
                <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center text-center">
                  <Loader2 className="w-10 h-10 text-[#F97316] animate-spin mb-4" />
                  <p className="text-black font-medium text-lg">AI is drafting your document...</p>
                  <p className="text-gray-500 text-sm mt-2 max-w-sm">Applying your context and ensuring legal formatting.</p>
                </div>
              )}
              
              {isEditing ? (
                <textarea 
                  value={generatedDraft}
                  onChange={(e) => setGeneratedDraft(e.target.value)}
                  className="w-full h-full min-h-[900px] focus:outline-none resize-none font-serif text-[12pt] leading-relaxed text-black bg-transparent"
                ></textarea>
              ) : (
                <div className="font-serif text-[12pt] leading-relaxed whitespace-pre-wrap text-black">
                  {livePreview}
                </div>
              )}
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
}
