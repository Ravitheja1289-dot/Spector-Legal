'use client';

import { FileText, Upload, Clock, Activity } from 'lucide-react';

export default function TemplatesSettings({ initialData }: { initialData?: any }) {
  const templates = initialData?.templates || [];
  
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-semibold text-foreground tracking-tight">Template Configuration</h2>
          <p className="text-muted-foreground text-[13px] mt-1">Manage custom firm templates and logic routing.</p>
        </div>
        <a 
          href="https://mail.google.com/mail/?view=cm&fs=1&to=contact@helition.com&su=Request%20for%20a%20new%20template&body=Please%20attach%20the%20file%20you%20want%20to%20upload%20as%20a%20template%20to%20this%20email.%20We%20will%20verify%20and%20add%20it%20as%20a%20feature."
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-4 py-2 bg-muted hover:bg-muted border border-input text-foreground rounded-lg text-[13px] font-medium transition-colors"
        >
          <Upload className="w-4 h-4" />
          Mail to Upload Template
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-muted border border-border p-6 rounded-xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center text-primary border border-input">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[13px] text-muted-foreground">Active Templates</p>
            <p className="text-2xl font-semibold text-foreground tracking-tight">{templates.length}</p>
          </div>
        </div>
        <div className="bg-muted border border-border p-6 rounded-xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-muted border border-input flex items-center justify-center text-foreground">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[13px] text-muted-foreground">Monthly Generations</p>
            <p className="text-2xl font-semibold text-foreground tracking-tight">0</p>
          </div>
        </div>
        <div className="bg-muted border border-border p-6 rounded-xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-muted border border-input flex items-center justify-center text-foreground">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[13px] text-muted-foreground">Hours Saved</p>
            <p className="text-2xl font-semibold text-foreground tracking-tight">0</p>
          </div>
        </div>
      </div>

      <div className="bg-muted border border-border rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border bg-background">
          <h3 className="text-[14px] font-semibold text-foreground">Recent Template Activity</h3>
        </div>
        <div className="divide-y divide-border">
          {templates.length > 0 ? (
            templates.slice(0, 5).map((template: any) => (
              <div key={template.id} className="p-4 flex items-center justify-between hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-muted border border-input flex items-center justify-center">
                    <FileText className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-[13px] font-medium text-foreground">{template.name}</p>
                    <p className="text-[11px] text-muted-foreground capitalize">{template.category || 'Template'}</p>
                  </div>
                </div>
                <div className="text-[11px] text-muted-foreground">
                  {new Date(template.created_at).toLocaleDateString()}
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-muted-foreground text-[13px]">
              No templates available.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
