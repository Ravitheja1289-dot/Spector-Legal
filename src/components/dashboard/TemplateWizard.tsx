'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, ChevronRight, FileText, Download, Save, Edit3, Loader2, PenTool, Sparkles, AlertTriangle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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
    if (!selectedMatter) {
      toast.error('Please choose a case first.');
      return;
    }
    setIsGenerating(true);
    setGeneratedDraft('');
    try {
      const matter = matters.find(m => m.id === selectedMatter);
      const matterContext = matter?.description ? `\n\nAdditional Case Context:\n${matter.description}` : '';

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${apiUrl}/api/v1/generate-document`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          template_content: template.template_content,
          system_prompt: template.system_prompt || "You are an expert legal drafter.",
          variables: formData,
          context: context + matterContext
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
      toast.error('Please Select a case first.');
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
          <Link href="/dashboard/document-studio" className="p-2 bg-muted hover:bg-muted border border-input rounded-lg text-muted-foreground hover:text-primary transition-colors shrink-0">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-foreground tracking-tight truncate">{template.name}</h1>
            <p className="text-muted-foreground text-xs uppercase tracking-wider font-medium">{template.category || 'Template Generator'}</p>
          </div>
        </div>
        
        {/* Actions Header */}
        <div className="flex items-center gap-3 overflow-x-auto pb-2 md:pb-0">
          <Select value={selectedMatter} onValueChange={(val) => setSelectedMatter(val || '')}>
            <SelectTrigger className="w-[180px] bg-background border border-input text-sm text-muted-foreground rounded-lg px-3 py-2.5 focus:outline-none focus:border-ring shrink-0 transition-all duration-300 hover:shadow-sm">
              <SelectValue placeholder="Save To Case...">
                {selectedMatter ? matters.find((m: any) => m.id === selectedMatter)?.title : "Save To Case..."}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {matters.map((m: any) => (
                <SelectItem key={m.id} value={m.id}>{m.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <button 
            onClick={saveToMatter}
            disabled={isSaving || !selectedMatter}
            className="px-4 py-2.5 bg-blue-500 hover:-translate-y-[1px] hover:shadow-md hover:ring-1 hover:ring-foreground/20 disabled:opacity-50 disabled:cursor-not-allowed text-black dark:text-white rounded-lg text-sm font-medium transition-all duration-300 flex items-center gap-2 shadow-[0_4px_12px_rgba(0,0,0,0.08)] shrink-0"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save
          </button>
          <div className="w-px h-6 bg-[#D1D5DB] mx-1 shrink-0 hidden md:block"></div>
          <button 
            onClick={exportDocx}
            className="px-4 py-2.5 bg-background border border-input text-muted-foreground hover:bg-muted rounded-lg text-sm font-medium transition-colors flex items-center gap-2 shrink-0"
          >
            <Download className="w-4 h-4" /> DOCX
          </button>
          <button 
            onClick={exportPdf}
            className="px-4 py-2.5 bg-background border border-input text-muted-foreground hover:bg-muted rounded-lg text-sm font-medium transition-colors flex items-center gap-2 shrink-0"
          >
            <FileText className="w-4 h-4" /> PDF
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row flex-1 gap-6 overflow-hidden">
        
        {/* LEFT PANEL: Form */}
        <div className="w-full lg:w-5/12 h-full bg-muted border border-border rounded-xl flex flex-col overflow-hidden shadow-xl print:hidden shrink-0">
          <div className="p-4 border-b border-border bg-background">
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2 uppercase tracking-wide">
              <PenTool className="w-4 h-4 text-primary" />
              Dynamic Input Form
            </h2>
          </div>
          
          <div className="flex-1 overflow-y-auto p-5 space-y-6">
            <div className="space-y-4">
              {variables.map((v: any, i: number) => (
                <div key={i} className="space-y-1.5">
                  <label className="text-[13px] font-medium text-muted-foreground flex items-center justify-between">
                    <span className="capitalize">{v.name.replace(/_/g, ' ')} {v.required && <span className="text-red-500">*</span>}</span>
                  </label>
                  <input 
                    type="text" 
                    value={formData[v.name] || ''}
                    onChange={(e) => handleVariableChange(v.name, e.target.value)}
                    placeholder={`Enter ${v.name.replace(/_/g, ' ')}`}
                    className="w-full bg-background border border-input text-foreground rounded-lg px-4 py-2.5 focus:outline-none focus:border-ring focus:ring-1 focus:ring-ring transition-all text-sm placeholder-[#9CA3AF]"
                  />
                </div>
              ))}
            </div>

            <div className="pt-6 border-t border-border">
              <label className="text-[13px] font-medium text-muted-foreground mb-2 block flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" /> Additional Context
              </label>
              <textarea 
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder="Example: Generate tenant-friendly language. Include late payment clause."
                className="w-full h-32 bg-background border border-input text-foreground rounded-lg p-4 focus:outline-none focus:border-ring focus:ring-1 focus:ring-ring transition-all text-sm resize-none placeholder-[#9CA3AF]"
              ></textarea>
            </div>
          </div>

          <div className="p-4 border-t border-border bg-background">
            <button 
              onClick={handleGenerate}
              disabled={isGenerating || !selectedMatter}
              className="w-full py-3 bg-primary hover:-translate-y-[1px] hover:shadow-md hover:ring-1 hover:ring-foreground/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground rounded-lg font-semibold shadow-[0_4px_12px_rgba(0,0,0,0.15)] flex items-center justify-center gap-2"
            >
              {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : (!selectedMatter ? <AlertTriangle className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />)} 
              {isGenerating ? 'Drafting...' : (!selectedMatter ? 'Choose a Case First' : 'Generate Draft')}
            </button>
          </div>
        </div>

        {/* RIGHT PANEL: Live Preview */}
        <div className="w-full lg:w-7/12 bg-[#E4E4E7] rounded-xl flex flex-col overflow-hidden shadow-2xl relative border border-input print:w-full print:h-auto print:overflow-visible print:border-none print:bg-background print:shadow-none">
          {/* Top Bar for Preview */}
          <div className="h-12 bg-[#F4F4F5] border-b border-[#D4D4D8] flex items-center justify-between px-4 shrink-0 print:hidden">
            <span className="text-xs font-semibold text-[#52525B] uppercase tracking-wider">Live Document Preview</span>
            {generatedDraft && (
              <button 
                onClick={() => setIsEditing(!isEditing)}
                className={`text-xs font-medium px-3 py-1.5 rounded-md transition-colors ${isEditing ? 'bg-primary text-primary-foreground' : 'bg-background border border-[#D4D4D8] text-[#52525B] hover:bg-[#E4E4E7]'}`}
              >
                {isEditing ? 'Done Editing' : 'Edit Draft'}
              </button>
            )}
          </div>
          
          {/* Paper Area */}
          <div className="flex-1 overflow-y-auto p-8 lg:p-12 print:p-0 print:overflow-visible flex justify-center bg-[#E4E4E7] print:bg-background">
            <div className="bg-white w-full max-w-[816px] min-h-[1056px] shadow-lg print:shadow-none p-12 print:p-0 relative">
              {isGenerating && (
                <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center text-center">
                  <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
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
