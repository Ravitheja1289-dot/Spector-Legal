'use client';

import { HardDrive, FileText, Database } from 'lucide-react';
import { getLimit } from '@/utils/limits';

export default function StorageSettings({ initialData }: { initialData?: any }) {
  const documents = initialData?.documents || [];
  const tier = initialData?.subscription?.tier || 'free';
  
  // Calculate total size in bytes, then convert to MB
  const totalSizeBytes = documents.reduce((acc: number, doc: any) => acc + (doc.size || 0), 0);
  const usedMb = (totalSizeBytes / (1024 * 1024)).toFixed(2);
  
  const storageLimit = getLimit(tier, 'storage');
  
  let percentUsed = 0;
  let limitDisplay = 'Unlimited';
  let progressColor = 'bg-green-500';
  
  if (storageLimit !== 'Unlimited') {
    percentUsed = Math.min(100, (parseFloat(usedMb) / (storageLimit as number)) * 100);
    limitDisplay = `${storageLimit} MB`;
    
    if (percentUsed >= 95) {
      progressColor = 'bg-red-500';
    } else if (percentUsed >= 50) {
      progressColor = 'bg-yellow-500';
    }
  }

  // Format bytes to readable string for document list
  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-xl font-semibold text-foreground tracking-tight">Storage & Data</h2>
        <p className="text-muted-foreground text-[13px] mt-1">Manage workspace storage limits and recent uploads.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-muted border border-border p-6 rounded-xl space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-muted border border-input flex items-center justify-center text-primary">
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[13px] font-medium text-foreground">Storage Usage</p>
              <p className="text-[11px] text-muted-foreground">{usedMb} MB of {limitDisplay} used</p>
            </div>
          </div>
          
          {storageLimit !== 'Unlimited' ? (
            <>
              <div className="w-full bg-muted rounded-full h-2 border border-input overflow-hidden">
                <div className={`${progressColor} h-2 rounded-full transition-all duration-300`} style={{ width: `${percentUsed}%` }}></div>
              </div>
              <p className="text-[11px] text-muted-foreground text-right">{percentUsed.toFixed(1)}% Capacity</p>
            </>
          ) : (
            <div className="flex items-center justify-between bg-muted border border-input rounded-lg px-4 py-2 mt-2">
              <span className="text-[12px] text-muted-foreground">Plan Capacity</span>
              <span className="text-[12px] font-medium text-primary">Unlimited</span>
            </div>
          )}
        </div>

        <div className="bg-muted border border-border p-6 rounded-xl flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-muted border border-input flex items-center justify-center text-muted-foreground">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[13px] font-medium text-foreground">Total Documents</p>
            <p className="text-2xl font-semibold text-foreground tracking-tight mt-1">{documents.length}</p>
          </div>
        </div>
      </div>

      <div className="bg-muted border border-border rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border bg-background">
          <h3 className="text-[14px] font-semibold text-foreground">Largest Documents</h3>
        </div>
        <div className="divide-y divide-border">
          {documents.length > 0 ? (
            documents.slice(0, 5).map((doc: any) => (
              <div key={doc.id} className="p-4 flex items-center justify-between hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-muted border border-input flex items-center justify-center">
                    <FileText className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-[13px] font-medium text-foreground truncate max-w-[200px] sm:max-w-xs">{doc.filename}</p>
                    <p className="text-[11px] text-muted-foreground">{new Date(doc.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="text-[12px] font-medium text-muted-foreground bg-muted border border-input px-2 py-1 rounded-md">
                  {formatBytes(doc.size || 0)}
                </div>
              </div>
            ))
          ) : (
            <div className="p-12 text-center flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-2xl bg-muted/50 border border-input flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-muted-foreground" />
              </div>
              <h4 className="text-[14px] font-medium text-foreground mb-1">No Documents Found</h4>
              <p className="text-muted-foreground text-[13px] max-w-[250px] mb-6">Upload your first document to see storage usage statistics.</p>
            </div>
          )}
        </div>
        <div className="p-4 border-t border-border bg-background flex justify-center">
          <button className="text-[12px] font-medium text-primary hover:text-primary transition-colors">
            View All Files
          </button>
        </div>
      </div>
    </div>
  );
}
