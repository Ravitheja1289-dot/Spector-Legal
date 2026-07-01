import AbstractBackground from '@/components/3d/AbstractBackground';

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-[100dvh] w-full bg-background overflow-hidden">
      <AbstractBackground />
      <div className="relative z-10 w-full h-full">
        {children}
      </div>
    </div>
  );
}
