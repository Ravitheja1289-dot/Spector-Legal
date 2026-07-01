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

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const row = e.currentTarget.closest('tr') || e.currentTarget.closest('.group') as HTMLElement;

    toast("Are you sure you want to delete this document?", {
      description: "This action cannot be undone.",
      action: {
        label: "Delete",
        onClick: () => {
          if (row) {
            row.style.opacity = '0.5';
            row.style.pointerEvents = 'none';
          }
          
          startTransition(async () => {
            try {
              await deleteDocumentAction(id, storagePath);
              toast.success("Document deleted successfully");
              if (row) row.style.display = 'none'; // Hide instead of remove to prevent React crash
              router.refresh();
            } catch (error) {
              console.error(error);
              toast.error("Failed to delete document");
              if (row) {
                row.style.opacity = '1';
                row.style.pointerEvents = 'auto';
                row.style.display = ''; // Restore display
              }
            }
          });
        }
      },
      cancel: {
        label: "Cancel",
        onClick: () => {}
      }
    });
  };

  return (
    <button 
      disabled={isPending}
      onClick={handleDelete}
      className={`p-2 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors group-hover:opacity-100 opacity-50 sm:opacity-100 ${isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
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
