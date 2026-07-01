'use client';

import { useSearchParams, useRouter, useParams, usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import Notepad from './Notepad';

export default function DocumentPreviewModal() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  
  const previewUrl = searchParams?.get('previewUrl');
  const docName = searchParams?.get('previewName');
  const matterId = params?.id as string;

  if (!previewUrl) return null;

  const close = () => {
    const newParams = new URLSearchParams(searchParams?.toString());
    newParams.delete('previewUrl');
    newParams.delete('previewName');
    router.replace(`${pathname}?${newParams.toString()}`, { scroll: false });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 md:p-6 animate-in fade-in duration-200">
      <div className="bg-muted border border-border rounded-2xl w-full max-w-[95vw] h-[90vh] flex flex-col md:flex-row overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button 
          onClick={close} 
          className="absolute top-4 right-4 z-50 p-2 bg-background/80 hover:bg-background text-foreground rounded-full transition-colors backdrop-blur-md border border-input shadow-sm"
        >
          <X className="w-5 h-5" />
        </button>

        {/* PDF Viewer - 65% width on large screens */}
        <div className="flex-1 h-full bg-secondary overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-border bg-background">
            <h3 className="text-foreground font-semibold truncate text-lg pr-12">{docName || 'Document Preview'}</h3>
          </div>
          <iframe 
            src={`${previewUrl}#toolbar=0`} 
            className="w-full flex-1 border-none bg-background"
            title={docName || 'Document Preview'}
          />
        </div>

        {/* Notes Side Panel - 35% width */}
        <div className="w-full md:w-[450px] lg:w-[500px] h-full border-t md:border-t-0 md:border-l border-border bg-muted flex flex-col shrink-0 relative z-40 pt-16 md:pt-0">
           <div className="flex-1 overflow-hidden p-4 md:p-6 pb-20 md:pb-6">
             <Notepad matterId={matterId} />
           </div>
        </div>
      </div>
    </div>
  );
}
