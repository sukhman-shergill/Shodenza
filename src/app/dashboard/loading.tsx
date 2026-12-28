export default function DashboardLoading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        {/* Pulse ring animation */}
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border-2 border-emerald-500/30 animate-ping" />
          <div className="absolute inset-1 rounded-full border-2 border-t-emerald-500 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
          <div className="absolute inset-3 rounded-full bg-emerald-500/20" />
        </div>
        <p className="text-sm text-muted-foreground animate-pulse">
          Loading dashboard…
        </p>
      </div>
    </div>
  );
}
