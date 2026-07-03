'use client';

import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

export default function NewClientButton({ canCreate, className }: { canCreate: boolean, className?: string }) {
  const router = useRouter();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!canCreate) {
      toast("Client limit reached", {
        description: "You have reached the maximum number of clients for your plan.",
        action: {
          label: "Upgrade",
          onClick: () => router.push('/dashboard/settings?tab=billing')
        },
        cancel: {
          label: "Cancel",
          onClick: () => {}
        }
      });
    } else {
      router.push('/onboarding');
    }
  };

  return (
    <button 
      onClick={handleClick}
      className={className || "flex items-center gap-2 px-4 py-2.5 bg-muted hover:-translate-y-[1px] hover:shadow-md hover:ring-1 hover:ring-foreground/20 transition-all duration-300 border border-input text-foreground rounded-lg font-medium transition-colors"}
    >
      <Plus className="w-4 h-4" />
      Add New Client
    </button>
  );
}
