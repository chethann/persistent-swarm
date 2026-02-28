import { memo } from "react";

function LoadingScreen() {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-surface gap-4">
      <div className="w-16 h-16 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center">
        <span className="text-2xl animate-spin text-blue-400">◈</span>
      </div>
      <h2 className="text-lg font-semibold text-white">Swarm Desktop</h2>
      <p className="text-sm text-gray-400">
        Loading orchestration state...
      </p>
    </div>
  );
}

export default memo(LoadingScreen);
