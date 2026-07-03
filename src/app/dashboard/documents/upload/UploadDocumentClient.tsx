'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { createClient } from '@/utils/supabase/client';
import { Upload, File, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { logAuditAction } from '@/utils/audit';
import { getLimit } from '@/utils/limits';

type UploadFileState = { id?: string; name: string; size: string; progress: number; complete: boolean; error?: string };

function UploadForm({ matters, tier = 'free', actualDocsCount = 0, actualStorageMb = 0 }: { matters: { id: string, title?: string, client_name?: string, matter_type?: string, organization_id?: string }[], tier?: string, actualDocsCount?: number, actualStorageMb?: number }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();
  
  // Try to default to the matter_id from the URL query parameters
  const defaultMatterId = searchParams.get('matter_id') || '';
  
  const [matterId, setMatterId] = useState<string>(defaultMatterId);
  const [uploadedFiles, setUploadedFiles] = useState<UploadFileState[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isPolling, setIsPolling] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !matterId) {
      if (!matterId) toast.error('Please Select a case first before uploading files.');
      return;
    }

    const filesToUpload = Array.from(e.target.files);
    
    // Check total document count limits
    const allowedDocsLimit = getLimit(tier, 'documents');
    if (allowedDocsLimit !== 'Unlimited') {
      if (actualDocsCount + uploadedFiles.length + filesToUpload.length > (allowedDocsLimit as number)) {
        toast.error(`Limit Reached: You have used ${actualDocsCount + uploadedFiles.length} out of ${allowedDocsLimit} documents. Please upgrade to upload more.`);
        return;
      }
    }
    
    // Check total storage limits (in MB)
    const allowedStorageLimit = getLimit(tier, 'storage');
    if (allowedStorageLimit !== 'Unlimited') {
      const currentUploadMb = filesToUpload.reduce((acc, f) => acc + f.size, 0) / (1024 * 1024);
      if (actualStorageMb + currentUploadMb > (allowedStorageLimit as number)) {
        toast.error(`Storage limit reached: Your plan allows up to ${allowedStorageLimit} MB. Please upgrade to upload more.`);
        return;
      }
    }

    // Check 5MB limit for Free tier
    if (tier === 'free') {
      const MAX_SIZE = 5 * 1024 * 1024;
      const oversizedFiles = filesToUpload.filter(f => f.size > MAX_SIZE);
      if (oversizedFiles.length > 0) {
        toast.error('Free plan limit: Files must be under 5MB. Please upgrade to Pro for larger files.');
        return;
      }
    }
    
    const newFilesState: UploadFileState[] = filesToUpload.map(file => ({
      name: file.name,
      size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
      progress: 0,
      complete: false
    }));

    const startingIndex = uploadedFiles.length;
    setUploadedFiles(prev => [...prev, ...newFilesState]);

    for (let i = 0; i < filesToUpload.length; i++) {
      const file = filesToUpload[i];
      const stateIndex = startingIndex + i;

      try {
        let progress = 10;
        setUploadedFiles(current => 
          current.map((f, idx) => idx === stateIndex ? { ...f, progress } : f)
        );

        const progressInterval = setInterval(() => {
          progress += Math.random() * 20;
          if (progress > 85) progress = 85; 
          setUploadedFiles(current => 
            current.map((f, idx) => idx === stateIndex ? { ...f, progress } : f)
          );
        }, 500);

        const uuid = crypto.randomUUID();
        const selectedMatter = matters.find(m => m.id === matterId);
        const orgId = selectedMatter?.organization_id || 'unknown-org';
        const storagePath = `${orgId}/${uuid}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;

        const { data: storageData, error: storageError } = await supabase.storage
          .from('matter-documents')
          .upload(storagePath, file, { cacheControl: '3600', upsert: false });

        if (storageError) throw storageError;

        const { data: dbData, error: dbError } = await supabase
          .from('documents')
          .insert([{
            matter_id: matterId,
            filename: file.name,
            storage_path: storageData.path,
            mime_type: file.type || 'application/octet-stream',
            size: file.size,
            status: 'uploaded'
          }])
          .select('id')
          .single();

        clearInterval(progressInterval);
        if (dbError) throw dbError;

        // Log the upload action
        if (selectedMatter?.organization_id) {
          await logAuditAction(supabase, 'DOCUMENT_UPLOADED', selectedMatter.organization_id, 'document', dbData.id, { filename: file.name });
        }

        setUploadedFiles(current => 
          current.map((f, idx) => 
            idx === stateIndex ? { ...f, progress: 100, complete: true, id: dbData.id } : f
          )
        );

      } catch (error: any) {
        console.error('Upload failed', error);
        toast.error(`Failed to upload ${file.name}`);
        setUploadedFiles(current => 
          current.map((f, idx) => 
            idx === stateIndex ? { ...f, progress: 0, error: error.message || 'Upload failed' } : f
          )
        );
      }
    }
  };

  const handleFinishAndAnalyze = async () => {
    const successfulFiles = uploadedFiles.filter(f => f.complete && f.id);
    if (successfulFiles.length === 0) {
      toast.error("No files successfully uploaded to analyze.");
      return;
    }

    setIsProcessing(true);
    
    // 1. Trigger backend processing
    for (const file of successfulFiles) {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        fetch(`${apiUrl}/api/v1/process-document`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ document_id: file.id })
        });
      } catch (e) {
        console.error('Failed to trigger backend processing for', file.name, e);
      }
    }

    // 2. Start Polling for completion
    setIsPolling(true);
    pollStatus(0, successfulFiles.map(f => f.id as string));
  };

  const pollStatus = async (retryCount: number, new_document_ids: string[]) => {
    try {
      const { data: docs } = await supabase
        .from('documents')
        .select('status')
        .eq('matter_id', matterId);
        
      if (!docs || docs.length === 0) {
        router.push(`/dashboard/matters/${matterId}`);
        return;
      }
      
      const stillProcessing = docs.some(d => d.status === 'processing' || d.status === 'uploaded');
      
      if (stillProcessing) {
        if (retryCount < 30) {
          setTimeout(() => pollStatus(retryCount + 1, new_document_ids), 3000);
          return;
        } else {
          throw new Error('Timed out waiting for processing to finish.');
        }
      }

      // All documents are processed (or failed), generate summary
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${apiUrl}/api/v1/generate-summary`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ matter_id: matterId, new_document_ids })
      });
      
      if (!res.ok) {
        let errorMsg = 'Summary API returned non-ok status';
        try {
          const errData = await res.json();
          if (errData.detail) errorMsg = errData.detail;
        } catch (_) {}
        throw new Error(errorMsg);
      }
      
      toast.success("Documents processed and AI Summary updated!");
      router.refresh();
      router.push(`/dashboard/matters/${matterId}`);
      
    } catch (e: any) {
      console.error(e);
      if (e.message && (e.message.includes('No documents found') || e.message.includes('No processed text chunks found'))) {
        toast.error('No documents could be analyzed. Summary was skipped.');
      } else {
        toast.error('AI Processing timed out or encountered an issue.');
      }
      router.push(`/dashboard/matters/${matterId}`);
    }
  };

  return (
    <div className="space-y-8">
      {/* Target Case Selection */}
      <div className="bg-muted border border-border rounded-xl p-6">
        <h2 className="text-lg font-medium text-foreground mb-4">Select Case</h2>
        <div className="max-w-md">
          <Select value={matterId} onValueChange={(val) => setMatterId(val || '')} disabled={isProcessing}>
            <SelectTrigger className="w-full bg-background border-input text-foreground">
              <SelectValue placeholder="Choose a case for these documents" />
            </SelectTrigger>
            <SelectContent className="bg-background border-input text-foreground">
              {matters.map((matter) => {
                let displayName = matter.title;
                if (matter.client_name) {
                  displayName = `${matter.client_name} - ${matter.matter_type || 'General'}`;
                }
                
                if (!displayName || displayName === matter.id || (displayName.length === 36 && displayName.includes('-'))) {
                  displayName = `Case ${matter.id.substring(0, 8)}`;
                }
                
                return (
                  <SelectItem key={matter.id} value={matter.id}>
                    {displayName}
                  </SelectItem>
                );
              })}
              {/* Fallback if the selected matterId is not in the matters list (e.g. recently created and not synced or pagination) */}
              {matterId && !matters.find(m => m.id === matterId) && (
                <SelectItem key={matterId} value={matterId}>
                  {`Case ${matterId.substring(0, 8)}`}
                </SelectItem>
              )}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Upload Area */}
      {matterId && (
        <div className="bg-muted border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium text-foreground">Select Files</h2>
            {getLimit(tier, 'documents') !== 'Unlimited' && (
              <span className={`px-2.5 py-1 rounded-full text-[11px] font-medium border ${(actualDocsCount + uploadedFiles.length) >= (getLimit(tier, 'documents') as number) ? 'bg-red-500/10 text-red-500 border-red-500/20' : 'bg-background text-muted-foreground border-input'}`}>
                Documents used: {actualDocsCount + uploadedFiles.length} / {getLimit(tier, 'documents')}
              </span>
            )}
          </div>
          <div className="relative group">
            <input
              type="file"
              multiple
              onChange={handleFileUpload}
              disabled={isProcessing}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 disabled:cursor-not-allowed"
              accept=".pdf,.doc,.docx,image/*"
            />
            <div className={`border-2 border-dashed border-input rounded-xl p-12 text-center transition-all ${!isProcessing && 'group-hover:border-black/50 group-hover:bg-muted/50'}`}>
              <Upload className={`w-10 h-10 mx-auto mb-4 ${!isProcessing ? 'text-muted-foreground group-hover:text-primary transition-colors' : 'text-[#D1D5DB]'}`} />
              <p className="text-foreground font-medium mb-1">Drop files here or click to browse</p>
              <p className="text-muted-foreground text-sm">Supports PDF, DOCX, JPG, PNG up to 50MB</p>
            </div>
          </div>

          {/* Uploaded Files List */}
          {uploadedFiles.length > 0 && (
            <div className="mt-8 space-y-3">
              <h3 className="text-sm font-medium text-foreground mb-4">Upload Progress</h3>
              {uploadedFiles.map((file, index) => (
                <div key={index} className="bg-muted border border-input rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <File className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm font-medium text-foreground truncate max-w-[200px] sm:max-w-xs">{file.name}</span>
                      <span className="text-xs text-muted-foreground">{file.size}</span>
                    </div>
                    {file.complete ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    ) : file.error ? (
                      <AlertCircle className="w-4 h-4 text-red-500" />
                    ) : (
                      <span className="text-xs font-medium text-primary">{Math.round(file.progress)}%</span>
                    )}
                  </div>
                  
                  {!file.complete && !file.error && (
                    <div className="h-1.5 w-full bg-[#D1D5DB] rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary transition-all duration-300"
                        style={{ width: `${file.progress}%` }}
                      />
                    </div>
                  )}
                  {file.error && (
                    <p className="text-xs text-red-500 mt-1">{file.error}</p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Process Button */}
          {uploadedFiles.length > 0 && (
            <div className="mt-8 flex justify-end">
              <button
                onClick={handleFinishAndAnalyze}
                disabled={isProcessing || !uploadedFiles.every(f => f.complete || f.error)}
                className="px-6 py-3 bg-primary hover:-translate-y-[1px] hover:shadow-md hover:ring-1 hover:ring-foreground/20 transition-all duration-300 disabled:bg-primary/50 disabled:cursor-not-allowed text-primary-foreground rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {isPolling ? 'AI is Processing...' : 'Starting Analysis...'}
                  </>
                ) : (
                  'Process & Analyze Documents'
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function UploadFormSkeleton() {
  return (
    <div className="bg-muted border border-border rounded-xl overflow-hidden shadow-2xl animate-pulse">
      <div className="p-6 border-b border-border bg-background">
        <div className="h-4 bg-muted rounded w-1/4 mb-2"></div>
        <div className="h-3 bg-muted rounded w-1/3"></div>
      </div>
      <div className="p-6">
        <div className="w-full h-32 border-2 border-dashed border-border rounded-xl bg-muted mb-6"></div>
        <div className="h-10 bg-muted rounded w-full"></div>
      </div>
    </div>
  );
}

export default function UploadDocumentClientWrapper(props: { matters: { id: string, title: string, organization_id?: string }[], tier?: string, actualDocsCount?: number, actualStorageMb?: number }) {
  return (
    <Suspense fallback={<UploadFormSkeleton />}>
      <UploadForm {...props} />
    </Suspense>
  );
}
