'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  FileText,
  Download,
  Save,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { createClient } from '@/utils/supabase/client';
import { toast } from 'sonner';
import type {
  CourtTemplate,
  MatterOption,
  TemplateSectionSpec,
} from '@/types/templates';
import {
  buildCourtDocumentHtml,
  ensureHtmlContent,
  escapeHtml,
} from '@/utils/courtDocument';
import SectionRichEditor from '@/components/dashboard/SectionRichEditor';

interface GenerateDocumentResponse {
  draft?: string;
  sections?: Record<string, string>;
}

interface Html2PdfOptions {
  margin: [number, number, number, number];
  filename: string;
  image: { type: 'jpeg' | 'png' | 'webp'; quality: number };
  html2canvas: { scale: number; useCORS?: boolean; backgroundColor?: string };
  jsPDF: { unit: string; format: string; orientation: 'portrait' | 'landscape' };
  pagebreak: { mode: string[] };
}

function getAlignmentClass(alignment?: TemplateSectionSpec['alignment']): string {
  switch (alignment) {
    case 'center':
      return 'text-center';
    case 'right':
      return 'text-right';
    case 'justify':
      return 'text-justify';
    case 'left':
    default:
      return 'text-left';
  }
}

export default function TemplateWizard({
  template,
  matters,
}: {
  template: CourtTemplate;
  matters: MatterOption[];
}) {
  const router = useRouter();
  const supabase = createClient();

  const sectionsSpec: TemplateSectionSpec[] = useMemo(() => {
    const raw = template.template_schema?.sections_spec ?? [];
    return [...raw].sort((a, b) => a.order - b.order);
  }, [template.template_schema]);

  const hasStructuredSections = sectionsSpec.length > 0;

  const [sectionContents, setSectionContents] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const section of template.template_schema?.sections_spec ?? []) {
      initial[section.id] = section.default_content ?? '';
    }
    return initial;
  });

  // Per-page inline overrides when the customer double-clicks a page to edit
  const [pageOverrides, setPageOverrides] = useState<Record<number, string>>({});
  const [editingPageNumber, setEditingPageNumber] = useState<number | null>(null);
  const [legacyDraft, setLegacyDraft] = useState<string>('');

  const [selectedMatter, setSelectedMatter] = useState('');
  const [instructions, setInstructions] = useState('');

  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isExportingDocx, setIsExportingDocx] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  // Group sections into discrete pages matching the uploaded PDF
  const pages = useMemo(() => {
    if (!hasStructuredSections) {
      return [
        {
          pageNumber: 1,
          sections: [] as TemplateSectionSpec[],
        },
      ];
    }

    const pageMap = new Map<number, TemplateSectionSpec[]>();
    for (const sec of sectionsSpec) {
      const p = sec.page ?? 1;
      const list = pageMap.get(p) ?? [];
      list.push(sec);
      pageMap.set(p, list);
    }

    return Array.from(pageMap.entries())
      .sort(([a], [b]) => a - b)
      .map(([pageNumber, secs]) => ({
        pageNumber,
        sections: secs,
      }));
  }, [hasStructuredSections, sectionsSpec]);

  const buildPageHtml = (pageNumber: number, secs: TemplateSectionSpec[]): string => {
    if (pageOverrides[pageNumber] !== undefined) {
      return pageOverrides[pageNumber];
    }
    if (!hasStructuredSections) {
      return ensureHtmlContent(legacyDraft || template.template_content || '');
    }
    return secs
      .map((sec) => {
        const content = sectionContents[sec.id] ?? sec.default_content;
        const headingHtml = sec.display_heading
          ? `<p style="font-weight: bold; text-align: left; margin-top: 8pt; margin-bottom: 5pt;">${escapeHtml(
              sec.display_heading
            )}</p>`
          : '';
        const bodyHtml = ensureHtmlContent(content);
        const boldStyle = sec.is_bold ? 'font-weight: bold;' : '';
        const alignStyle = `text-align: ${sec.alignment || 'left'};`;
        return `<div style="${alignStyle} ${boldStyle} margin-bottom: 10pt;">${headingHtml}${bodyHtml}</div>`;
      })
      .join('');
  };

  const handleGenerate = async () => {
    if (!selectedMatter && !instructions.trim()) {
      toast.error('Please select a case or share your details first.');
      return;
    }

    setIsGenerating(true);
    setEditingPageNumber(null);
    setPageOverrides({});

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const matter = matters.find((m) => m.id === selectedMatter);
      const matterContext = matter
        ? `\n\nSelected Case: ${matter.title}${
            matter.client_name ? `\nClient: ${matter.client_name}` : ''
          }${matter.description ? `\nDescription: ${matter.description}` : ''}`
        : '';

      const res = await fetch(`${apiUrl}/api/v1/generate-document`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          template_content: template.template_content,
          system_prompt:
            template.system_prompt || 'You are an expert legal drafter.',
          sections_spec: hasStructuredSections ? sectionsSpec : undefined,
          variables: {},
          context:
            (instructions.trim() ||
              'Draft a complete, court-ready document based on the case record.') +
            matterContext,
          matter_id: selectedMatter || undefined,
        }),
      });

      if (!res.ok) throw new Error('Generation failed');
      const data = (await res.json()) as GenerateDocumentResponse;

      if (hasStructuredSections && data.sections) {
        setSectionContents((prev) => {
          const next = { ...prev };
          for (const section of sectionsSpec) {
            if (typeof data.sections?.[section.id] === 'string') {
              next[section.id] = data.sections[section.id];
            }
          }
          return next;
        });
        toast.success('Document generated.');
      } else if (typeof data.draft === 'string') {
        if (hasStructuredSections) {
          setPageOverrides({ 1: ensureHtmlContent(data.draft) });
        } else {
          setLegacyDraft(data.draft);
        }
        toast.success('Document generated.');
      } else {
        throw new Error('Unexpected response format');
      }
    } catch (error) {
      console.error(error);
      toast.error('Could not reach the backend server. Please make sure it is running.');
    } finally {
      setIsGenerating(false);
    }
  };

  const getCourtHtml = (): string => {
    if (Object.keys(pageOverrides).length > 0 || !hasStructuredSections) {
      const combined = pages
        .map((p, idx) => {
          const html = buildPageHtml(p.pageNumber, p.sections);
          const breakStyle =
            idx > 0 ? 'page-break-before: always; break-before: page;' : '';
          return `<div style="${breakStyle}">${html}</div>`;
        })
        .join('');
      return `<div style="font-family: 'Times New Roman', Times, serif; font-size: 11.5pt; line-height: 1.45; color: #000000;">${combined}</div>`;
    }

    return buildCourtDocumentHtml({
      sections: sectionsSpec,
      sectionContents,
      formData: {},
      legacyContent: legacyDraft || template.template_content,
    });
  };

  const safeBaseFilename = template.name.trim().replace(/\s+/g, '_') || 'Legal_Document';

  const exportDocx = async () => {
    setIsExportingDocx(true);
    try {
      const response = await fetch('/api/export-docx', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          html: getCourtHtml(),
          filename: safeBaseFilename,
        }),
      });

      if (!response.ok) {
        const errData = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(errData.error || 'DOCX export failed');
      }

      const blob = await response.blob();
      const { saveAs } = await import('file-saver');
      saveAs(blob, `${safeBaseFilename}.docx`);
      toast.success('Downloaded Word document (.docx)');
    } catch (error) {
      console.error(error);
      toast.error('Failed to export Word document.');
    } finally {
      setIsExportingDocx(false);
    }
  };

  const exportPdf = async () => {
    setIsExportingPdf(true);
    try {
      const html2pdf = (await import('html2pdf.js')).default;
      const container = document.createElement('div');
      container.innerHTML = getCourtHtml();
      container.style.backgroundColor = '#ffffff';
      container.style.color = '#000000';

      const opt: Html2PdfOptions = {
        margin: [1, 1, 1, 1],
        filename: `${safeBaseFilename}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
        jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
      };

      await (
        html2pdf() as {
          set: (o: Html2PdfOptions) => {
            from: (el: HTMLElement) => { save: () => Promise<void> };
          };
        }
      )
        .set(opt)
        .from(container)
        .save();
      toast.success('Downloaded PDF');
    } catch (error) {
      console.error(error);
      toast.error('Failed to export PDF.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const saveToMatter = async () => {
    if (!selectedMatter) {
      toast.error('Please select a case first.');
      return;
    }

    const matter = matters.find((m) => m.id === selectedMatter);
    if (!matter?.organization_id) {
      toast.error('Selected case is missing organization context.');
      return;
    }

    setIsSaving(true);
    try {
      const dateStr = new Date().toISOString().split('T')[0];
      const filename = `${template.name} - ${dateStr}.docx`;

      const response = await fetch('/api/export-docx', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          html: getCourtHtml(),
          filename: safeBaseFilename,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to build DOCX for saving');
      }

      const docxBlob = await response.blob();
      const storagePath = `${matter.organization_id}/${Date.now()}_${safeBaseFilename}.docx`;

      const { error: uploadError } = await supabase.storage
        .from('matter-documents')
        .upload(storagePath, docxBlob, {
          contentType:
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        });

      if (uploadError) throw uploadError;

      const { error: dbError } = await supabase.from('documents').insert({
        matter_id: selectedMatter,
        filename,
        storage_path: storagePath,
        mime_type:
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        status: 'processed',
      });

      if (dbError) throw dbError;

      toast.success('Saved to case.');
      router.push(`/dashboard/matters/${selectedMatter}`);
    } catch (error) {
      console.error(error);
      toast.error('Failed to save document to case.');
    } finally {
      setIsSaving(false);
    }
  };

  const selectedMatterTitle = matters.find((m) => m.id === selectedMatter)?.title;

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] animate-in fade-in duration-500 pb-6">
      {/* Header */}
      <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/dashboard/document-studio"
            className="p-2 bg-muted hover:bg-muted/80 border border-border rounded-lg text-muted-foreground hover:text-foreground transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-lg font-semibold text-foreground tracking-tight truncate">
              {template.name}
            </h1>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 shrink-0">
          <button
            type="button"
            onClick={saveToMatter}
            disabled={isSaving || !selectedMatter}
            className="px-3.5 py-2 bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 shrink-0"
          >
            {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            Save to Case
          </button>

          <button
            type="button"
            onClick={exportDocx}
            disabled={isExportingDocx}
            className="px-3.5 py-2 bg-background border border-input text-foreground hover:bg-muted disabled:opacity-50 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 shrink-0"
          >
            {isExportingDocx ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            Word
          </button>

          <button
            type="button"
            onClick={exportPdf}
            disabled={isExportingPdf}
            className="px-3.5 py-2 bg-background border border-input text-foreground hover:bg-muted disabled:opacity-50 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 shrink-0"
          >
            {isExportingPdf ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileText className="w-3.5 h-3.5" />
            )}
            PDF
          </button>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="flex flex-col lg:flex-row flex-1 gap-6 overflow-hidden">
        {/* LEFT PANEL: Simple Case + Details Input */}
        <div className="w-full lg:w-4/12 h-full bg-card border border-border rounded-xl flex flex-col overflow-hidden shadow-sm print:hidden shrink-0">
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">
                Case File
              </label>
              <Select
                value={selectedMatter}
                onValueChange={(val) => setSelectedMatter(val || '')}
              >
                <SelectTrigger className="w-full bg-background border border-input text-sm text-foreground rounded-lg px-3 py-2.5">
                  <SelectValue placeholder="Choose a case...">
                    {selectedMatterTitle ?? 'Choose a case...'}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {matters.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 flex-1 flex flex-col">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">
                Case & Defense Details
              </label>
              <textarea
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Share the court name, plaintiff/defendant names, suit number, facts, denials, and documents to include..."
                className="w-full h-64 bg-background border border-input text-foreground rounded-lg p-3.5 focus:outline-none focus:border-ring focus:ring-1 focus:ring-ring transition-all text-sm resize-none placeholder:text-muted-foreground/60 leading-relaxed"
              />
            </div>
          </div>

          <div className="p-4 border-t border-border bg-card">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full py-3 bg-primary hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground rounded-lg font-medium text-sm flex items-center justify-center gap-2 shadow-sm"
            >
              {isGenerating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              {isGenerating ? 'Generating...' : 'Generate Document'}
            </button>
          </div>
        </div>

        {/* RIGHT PANEL: Paginated Document Preview (Double-click any page to edit) */}
        <div className="w-full lg:w-8/12 bg-zinc-200 dark:bg-zinc-900 rounded-xl flex flex-col overflow-hidden shadow-sm relative border border-border print:w-full print:h-auto print:overflow-visible print:border-none print:bg-white print:shadow-none">
          <div className="flex-1 overflow-y-auto p-6 lg:p-10 print:p-0 print:overflow-visible flex flex-col items-center gap-8 bg-zinc-200 dark:bg-zinc-900 print:bg-white">
            {pages.map(({ pageNumber, sections }) => {
              const isEditingThisPage = editingPageNumber === pageNumber;
              const pageHtml = buildPageHtml(pageNumber, sections);

              return (
                <div
                  key={pageNumber}
                  onDoubleClick={() => {
                    if (!isEditingThisPage && !isGenerating) {
                      setEditingPageNumber(pageNumber);
                    }
                  }}
                  title={isEditingThisPage ? undefined : 'Double-click to edit'}
                  style={{ fontFamily: "'Times New Roman', Times, serif" }}
                  className="bg-white text-black w-full max-w-[816px] min-h-[1056px] shrink-0 shadow-md print:shadow-none px-14 py-14 print:p-0 relative cursor-text"
                >
                  {isGenerating && (
                    <div className="absolute inset-0 bg-white/85 backdrop-blur-sm z-20 flex flex-col items-center justify-center text-center px-6">
                      <Loader2 className="w-8 h-8 text-zinc-900 animate-spin mb-3" />
                      <p className="text-zinc-900 font-sans font-medium text-sm">
                        Drafting document...
                      </p>
                    </div>
                  )}

                  {isEditingThisPage ? (
                    <SectionRichEditor
                      initialContent={pageHtml}
                      onCancel={() => setEditingPageNumber(null)}
                      onSave={(html) => {
                        setPageOverrides((prev) => ({
                          ...prev,
                          [pageNumber]: html,
                        }));
                        setEditingPageNumber(null);
                      }}
                    />
                  ) : pageOverrides[pageNumber] !== undefined ? (
                    <div
                      className="text-[11.5pt] leading-[1.45] text-black [&_p]:mb-2.5 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6"
                      dangerouslySetInnerHTML={{ __html: pageOverrides[pageNumber] }}
                    />
                  ) : hasStructuredSections ? (
                    <div className="space-y-3 text-[11.5pt] leading-[1.45] text-black">
                      {sections.map((section) => {
                        const content =
                          sectionContents[section.id] ?? section.default_content;
                        return (
                          <div key={section.id}>
                            {section.display_heading && (
                              <p className="font-bold text-[11.5pt] text-black text-left mb-1.5 mt-2">
                                {section.display_heading}
                              </p>
                            )}
                            <div
                              className={`text-[11.5pt] leading-[1.45] text-black [&_p]:mb-2.5 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 ${
                                section.is_bold ? 'font-bold ' : ''
                              }${getAlignmentClass(section.alignment)}`}
                              dangerouslySetInnerHTML={{
                                __html: ensureHtmlContent(content),
                              }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div
                      className="text-[11.5pt] leading-[1.45] text-black [&_p]:mb-2.5 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6"
                      dangerouslySetInnerHTML={{ __html: pageHtml }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
