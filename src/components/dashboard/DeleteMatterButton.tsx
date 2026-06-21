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

    if (window.confirm("Are you sure you want to delete this matter and all of its documents? This action cannot be undone.")) {
      startTransition(async () => {
        try {
          await deleteMatterAction(id);
          toast.success("Matter deleted successfully");
          router.refresh();
        } catch (error) {
          console.error(error);
          toast.error("Failed to delete matter");
        }
      });
    }
  };

  return (
    <button 
      disabled={isPending}
      onClick={handleDelete}
      className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-[#A1A1AA] hover:text-red-500 hover:bg-red-500/10 transition-colors ${isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
      title="Delete Matter"
    >
      {isPending ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Trash2 className="w-4 h-4" />
      )}
    </button>
  );
}
