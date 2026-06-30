'use client';

import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

export default function NewCaseButton({ canCreate, className }: { canCreate: boolean, className?: string }) {
  const router = useRouter();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!canCreate) {
      toast("Case limit reached", {
        description: "You have reached the maximum number of cases for your plan.",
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
      className={className || "flex items-center gap-2 px-3 py-2 bg-[#F97316] hover:bg-[#EA580C] text-white rounded-lg text-[13px] font-medium transition-colors shadow-[0_0_15px_rgba(249,115,22,0.2)]"}
    >
      <Plus className="w-4 h-4" />
      New Case
    </button>
  );
}
