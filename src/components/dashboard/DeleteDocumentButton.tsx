'use client';

import { Trash2, Loader2 } from 'lucide-react';
import { useTransition } from 'react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

export default function DeleteDocumentButton({ 
  id, 
  storagePath, 
  deleteDocumentAction 
}: { 
  id: string; 
  storagePath: string; 
  deleteDocumentAction: (id: string, storagePath: string) => Promise<void> 
}) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this document? This action cannot be undone.")) {
      startTransition(async () => {
        try {
          await deleteDocumentAction(id, storagePath);
          toast.success("Document deleted successfully");
          router.refresh();
        } catch (error) {
          console.error(error);
          toast.error("Failed to delete document");
        }
      });
    }
  };

  return (
    <button 
      disabled={isPending}
      onClick={handleDelete}
      className={`p-2 text-[#A1A1AA] hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors group-hover:opacity-100 opacity-50 sm:opacity-100 ${isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
      title="Delete Document"
    >
      {isPending ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Trash2 className="w-4 h-4" />
      )}
    </button>
  );
}
