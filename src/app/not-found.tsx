import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="max-w-lg w-full text-center space-y-8">
        {/* Animated leaf/herb illustration */}
        <div className="relative mx-auto w-32 h-32">
          <div className="absolute inset-0 rounded-full bg-emerald-500/10 dark:bg-emerald-500/15 animate-pulse" />
          <div className="absolute inset-4 rounded-full bg-emerald-500/15 dark:bg-emerald-500/20 flex items-center justify-center">
            <span className="text-5xl">🌿</span>
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-7xl font-black text-gradient-emerald">404</h1>
          <h2 className="text-xl font-semibold text-foreground">
            Page not found
          </h2>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto">
            The page you&apos;re looking for doesn&apos;t exist or has been
            moved. Like an herb lost in the supply chain, let&apos;s trace it
            back.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 justify-center">
          <Link
            href="/"
            className="px-5 py-2.5 rounded-lg bg-emerald-600 text-white text-sm font-medium
                       hover:bg-emerald-700 transition-colors focus:outline-none focus:ring-2
                       focus:ring-emerald-500 focus:ring-offset-2"
          >
            Go home
          </Link>
          <Link
            href="/verify"
            className="px-5 py-2.5 rounded-lg border border-border text-sm font-medium
                       text-foreground hover:bg-muted transition-colors"
          >
            Verify a batch
          </Link>
          <Link
            href="/chat"
            className="px-5 py-2.5 rounded-lg border border-border text-sm font-medium
                       text-foreground hover:bg-muted transition-colors"
          >
            Ask Shodenza AI
          </Link>
        </div>
      </div>
    </div>
  );
}
