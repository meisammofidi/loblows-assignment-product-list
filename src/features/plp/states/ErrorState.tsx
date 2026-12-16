export interface ErrorStateProps {
  message?: string;
  onRetry: () => void;
}

/** Shown when the first page can't be loaded. */
export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-6 py-16 text-center">
      <p className="text-lg font-semibold text-red-800">We couldn&apos;t load products</p>
      {message && <p className="mt-1 text-sm text-red-700">{message}</p>}
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 rounded-md bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
      >
        Try again
      </button>
    </div>
  );
}
