'use client';

import { Trash2, Loader2 } from 'lucide-react';
import { useTransition } from 'react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

export default function DeleteMatterButton({ 
  id, 
  deleteMatterAction 
}: { 
  id: string; 
  deleteMatterAction: (id: string) => Promise<void> 
}) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent triggering the row link
    e.stopPropagation();

    const row = e.currentTarget.closest('tr');

    toast("Are you sure you want to delete this case?", {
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
              await deleteMatterAction(id);
              toast.success("Matter deleted successfully");
              if (row) row.style.display = 'none'; // Hide instead of remove to prevent React crash
              router.refresh();
            } catch (error) {
              console.error(error);
              toast.error("Failed to delete matter");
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
      className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-colors ${isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
      title="Delete Case"
    >
      {isPending ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Trash2 className="w-4 h-4" />
      )}
    </button>
  );
}
