import { memo } from "react";

interface ErrorScreenProps {
  error: string;
  onRetry: () => void;
}

function ErrorScreen({ error, onRetry }: ErrorScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-surface gap-4">
      <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-2xl text-red-400">
        !
      </div>
      <h2 className="text-lg font-semibold text-white">
        Failed to Load State
      </h2>
      <p className="text-sm text-gray-400 max-w-md text-center">{error}</p>
      <p className="text-xs text-gray-600 max-w-md text-center">
        Make sure you launched the app from the repo root (the directory
        containing .swarm_state/)
      </p>
      <button
        onClick={onRetry}
        className="mt-2 px-4 py-2 rounded-lg bg-accent-blue/20 border border-accent-blue/40 text-accent-blue text-sm font-medium hover:bg-accent-blue/30 transition-colors"
      >
        Retry
      </button>
    </div>
  );
}

export default memo(ErrorScreen);
