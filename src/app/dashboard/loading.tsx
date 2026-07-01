export default function DashboardLoading() {
  return (
    <div className="flex-1 h-full p-8 md:p-10 space-y-8 animate-in fade-in duration-500">
      {/* Header Skeleton */}
      <div className="flex items-center justify-between">
        <div className="space-y-3">
          <div className="h-8 w-48 bg-muted rounded-md animate-pulse" />
          <div className="h-4 w-72 bg-muted rounded-md animate-pulse" />
        </div>
        <div className="h-10 w-32 bg-muted rounded-md animate-pulse hidden md:block" />
      </div>

      {/* Stats/Cards Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 border border-border bg-card rounded-xl p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="h-4 w-24 bg-muted rounded-md animate-pulse" />
              <div className="h-4 w-4 bg-muted rounded-full animate-pulse" />
            </div>
            <div className="h-8 w-16 bg-muted rounded-md animate-pulse" />
          </div>
        ))}
      </div>

      {/* Main Content Area Skeleton */}
      <div className="border border-border bg-card rounded-xl p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div className="h-5 w-40 bg-muted rounded-md animate-pulse" />
          <div className="h-8 w-24 bg-muted rounded-md animate-pulse" />
        </div>
        
        {/* List items skeleton */}
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center justify-between p-2">
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 bg-muted rounded-full animate-pulse" />
                <div className="space-y-2">
                  <div className="h-4 w-32 bg-muted rounded-md animate-pulse" />
                  <div className="h-3 w-24 bg-muted/60 rounded-md animate-pulse" />
                </div>
              </div>
              <div className="h-8 w-20 bg-muted rounded-md animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
