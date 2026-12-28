"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100">
        <div className="min-h-screen flex items-center justify-center px-4">
          <div className="max-w-md w-full text-center space-y-6">
            <div className="mx-auto w-20 h-20 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <svg
                className="w-10 h-10 text-red-600 dark:text-red-400"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                />
              </svg>
            </div>

            <div>
              <h1 className="text-2xl font-bold mb-2">Critical Error</h1>
              <p className="text-sm opacity-70">
                The application encountered a critical error. Please try
                refreshing the page.
              </p>
              {error.digest && (
                <p className="text-xs opacity-40 mt-1 font-mono">
                  Reference: {error.digest}
                </p>
              )}
            </div>

            <button
              onClick={reset}
              className="px-6 py-3 rounded-lg bg-emerald-600 text-white text-sm font-medium
                         hover:bg-emerald-700 transition-colors"
            >
              Reload application
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
