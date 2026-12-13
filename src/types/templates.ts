export type SectionMode = 'locked' | 'ai_slot';

export type SectionAlignment = 'left' | 'center' | 'right' | 'justify';

export interface TemplateVariable {
  name: string;
  label?: string;
  type?: 'text' | 'date' | 'number' | 'textarea';
  required?: boolean;
  placeholder?: string;
  default_value?: string;
}

export interface TemplateSectionSpec {
  id: string;
  title: string;
  display_heading?: string;
  order: number;
  page?: number;
  section_type: string;
  mode: SectionMode;
  alignment?: SectionAlignment;
  is_bold?: boolean;
  default_content: string;
  ai_instruction?: string;
  keep_together?: boolean;
  page_break_before?: boolean;
}

export interface CourtFormatSpec {
  page_size?: 'A4' | 'Letter';
  margins_inches?: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
  font_family?: string;
  font_size_pt?: number;
  line_height?: number;
}

export interface TemplateSchema {
  variables?: TemplateVariable[];
  sections_spec?: TemplateSectionSpec[];
  court_format?: CourtFormatSpec;
}

export interface CourtTemplate {
  id: string;
  name: string;
  category?: string | null;
  description?: string | null;
  template_content: string;
  system_prompt?: string | null;
  template_schema?: TemplateSchema | null;
  created_at: string;
}

export interface MatterOption {
  id: string;
  title: string;
  client_name?: string | null;
  description?: string | null;
  organization_id?: string | null;
}
