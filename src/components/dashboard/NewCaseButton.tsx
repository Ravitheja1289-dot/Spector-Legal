'use client';

import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

export default function NewCaseButton({ canCreate, currentCount, limit, className }: { canCreate: boolean, currentCount: number, limit: number | 'Unlimited', className?: string }) {
  const router = useRouter();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!canCreate) {
      toast("Case limit reached", {
        description: `You have used ${currentCount} out of ${limit} cases. Please upgrade to create more.`,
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
      className={className || "flex items-center gap-2 px-3 py-2 bg-primary hover:-translate-y-[1px] hover:shadow-md hover:ring-1 hover:ring-foreground/20 transition-all duration-300 text-primary-foreground rounded-lg text-[13px] font-medium transition-colors shadow-[0_4px_12px_rgba(0,0,0,0.08)]"}
    >
      <Plus className="w-4 h-4" />
      New Case
    </button>
  );
}
