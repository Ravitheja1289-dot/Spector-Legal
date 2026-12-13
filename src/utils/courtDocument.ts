import type { SectionAlignment, TemplateSectionSpec } from '@/types/templates';

const PLACEHOLDER_REGEX = /\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g;

/**
 * Replaces `{{variable}}` placeholders with values from `formData`.
 * Leaves unfilled placeholders intact so the completeness linter can flag them.
 */
export function interpolateVariables(
  content: string,
  formData: Record<string, string>
): string {
  if (!content) return '';
  return content.replace(PLACEHOLDER_REGEX, (match, varName: string) => {
    const value = formData[varName];
    return value && value.trim().length > 0 ? value : match;
  });
}

/**
 * Finds all unfilled `{{variable}}` placeholders in a string.
 */
export function findUnfilledPlaceholders(content: string): string[] {
  if (!content) return [];
  const matches: string[] = [];
  let match: RegExpExecArray | null;
  const regex = new RegExp(PLACEHOLDER_REGEX.source, 'g');
  while ((match = regex.exec(content)) !== null) {
    matches.push(match[1]);
  }
  return matches;
}

/**
 * Escapes HTML special characters for safe rendering of plain-text segments.
 */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Heuristic check to determine whether a string already contains HTML markup
 * (e.g., saved from TipTap) rather than plain text.
 */
export function isHtmlContent(content: string): boolean {
  return /<\/?(p|div|h[1-6]|ul|ol|li|strong|em|b|i|u|br|blockquote|table|tr|td|th)\b[^>]*>/i.test(
    content
  );
}

/**
 * Converts plain text with newlines into semantic HTML paragraphs for TipTap / DOCX / PDF.
 * If the content is already HTML, returns it as-is.
 */
export function ensureHtmlContent(content: string): string {
  if (!content) return '<p></p>';
  if (isHtmlContent(content)) {
    return content;
  }
  const paragraphs = content.split(/\n{2,}/);
  return paragraphs
    .map((para) => {
      const escaped = escapeHtml(para).replace(/\n/g, '<br />');
      return `<p>${escaped}</p>`;
    })
    .join('');
}

/**
 * Highlights any remaining `{{var}}` placeholders in HTML with an amber inline mark
 * for the live court preview.
 */
export function highlightPlaceholdersInHtml(html: string): string {
  // Split by HTML tags so we never replace inside tag attributes
  return html
    .split(/(<[^>]+>)/g)
    .map((part) => {
      if (part.startsWith('<') && part.endsWith('>')) {
        return part;
      }
      return part.replace(
        PLACEHOLDER_REGEX,
        '<mark class="bg-amber-200/90 text-amber-950 px-1 py-0.5 rounded font-mono text-[10.5pt] border border-amber-400">{{$1}}</mark>'
      );
    })
    .join('');
}

function getAlignmentStyle(alignment?: SectionAlignment): string {
  switch (alignment) {
    case 'center':
      return 'text-align: center;';
    case 'right':
      return 'text-align: right;';
    case 'justify':
      return 'text-align: justify;';
    case 'left':
    default:
      return 'text-align: left;';
  }
}

function shouldKeepTogether(section: TemplateSectionSpec): boolean {
  if (section.keep_together) return true;
  const type = section.section_type.toLowerCase();
  return type === 'signature' || type === 'verification';
}

/**
 * Builds clean, court-grade semantic HTML suitable for DOCX and PDF export.
 */
export function buildCourtDocumentHtml(params: {
  sections: TemplateSectionSpec[];
  sectionContents: Record<string, string>;
  formData: Record<string, string>;
  legacyContent?: string;
}): string {
  const { sections, sectionContents, formData, legacyContent } = params;

  const wrapperStart =
    '<div style="font-family: \'Times New Roman\', Times, serif; font-size: 11.5pt; line-height: 1.45; color: #000000;">';
  const wrapperEnd = '</div>';

  if (sections.length === 0) {
    const interpolated = interpolateVariables(legacyContent ?? '', formData);
    const bodyHtml = ensureHtmlContent(interpolated);
    return `${wrapperStart}${bodyHtml}${wrapperEnd}`;
  }

  let previousPage = sections[0]?.page ?? 1;

  const sectionBlocks = sections
    .map((section, index) => {
      const currentPage = section.page ?? previousPage;
      const needsPageBreak =
        Boolean(section.page_break_before) || (index > 0 && currentPage > previousPage);
      previousPage = currentPage;

      const raw = sectionContents[section.id] ?? section.default_content;
      const interpolated = interpolateVariables(raw, formData);
      const bodyHtml = ensureHtmlContent(interpolated);
      const headingHtml = section.display_heading
        ? `<p style="font-weight: bold; text-align: left; margin-top: 8pt; margin-bottom: 5pt;">${escapeHtml(
            section.display_heading
          )}</p>`
        : '';

      const styles: string[] = [
        getAlignmentStyle(section.alignment),
        'margin-bottom: 10pt;',
      ];
      if (section.is_bold) {
        styles.push('font-weight: bold;');
      }
      if (shouldKeepTogether(section)) {
        styles.push('page-break-inside: avoid;');
        styles.push('break-inside: avoid;');
      }
      if (needsPageBreak) {
        styles.push('page-break-before: always;');
        styles.push('break-before: page;');
      }

      return `<section style="${styles.join(' ')}">${headingHtml}${bodyHtml}</section>`;
    })
    .join('');

  return `${wrapperStart}${sectionBlocks}${wrapperEnd}`;
}
