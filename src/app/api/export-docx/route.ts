import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import HTMLtoDOCX from 'html-to-docx';
import { createClient } from '@/utils/supabase/server';

/**
 * Strips potentially dangerous or SSRF-inducing tags (<script>, <iframe>, <img>)
 * from HTML before passing it to html-to-docx.
 */
function sanitizeHtmlForDocx(rawHtml: string): string {
  return rawHtml
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<script\b[^>]*\/?>/gi, '')
    .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, '')
    .replace(/<iframe\b[^>]*\/?>/gi, '')
    .replace(/<img\b[^>]*>[\s\S]*?<\/img>/gi, '')
    .replace(/<img\b[^>]*\/?>/gi, '');
}

/**
 * Sanitizes a user-supplied filename for safe Content-Disposition headers.
 */
function sanitizeFilename(rawName?: unknown): string {
  if (typeof rawName !== 'string' || !rawName.trim()) {
    return 'document.docx';
  }
  const base = rawName
    .trim()
    .replace(/[/\\?%*:|"<>]/g, '_')
    .replace(/\s+/g, '_')
    .replace(/\.docx$/i, '');
  const safeBase = base.slice(0, 120) || 'document';
  return `${safeBase}.docx`;
}

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const supabase = createClient(cookieStore);
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = (await request.json()) as { html?: unknown; filename?: unknown };
    const { html, filename } = body;

    if (typeof html !== 'string' || !html.trim()) {
      return NextResponse.json({ error: 'HTML content is required' }, { status: 400 });
    }

    const sanitizedHtml = sanitizeHtmlForDocx(html);
    const safeFilename = sanitizeFilename(filename);

    const docxBuffer = await HTMLtoDOCX(sanitizedHtml, null, {
      table: { row: { cantSplit: true } },
      margins: { top: 1440, right: 1440, bottom: 1440, left: 2160 },
      font: 'Times New Roman',
      fontSize: 24,
      footer: true,
      pageNumber: true,
    });

    return new NextResponse(docxBuffer, {
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="${safeFilename}"`,
      },
    });
  } catch (error) {
    console.error('Error generating DOCX:', error);
    return NextResponse.json({ error: 'Failed to generate DOCX' }, { status: 500 });
  }
}
