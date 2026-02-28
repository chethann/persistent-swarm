import { memo } from "react";

interface HeaderProps {
  featureName: string;
  state: string;
  onRefresh: () => void;
  loading: boolean;
  activeTab: "graph" | "flows" | "log" | "copilot" | "files";
  onTabChange: (tab: "graph" | "flows" | "log" | "copilot" | "files") => void;
}

function Header({
  featureName,
  state,
  onRefresh,
  loading,
  activeTab,
  onTabChange,
}: HeaderProps) {
  return (
    <header className="h-12 border-b border-border bg-surface-raised flex items-center justify-between px-4 shrink-0 select-none">
      {/* Left: branding */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-accent-blue text-lg font-bold">◈</span>
          <span className="text-sm font-semibold text-white tracking-wide">
            Swarm Desktop
          </span>
        </div>
        <span className="text-[10px] text-gray-600 font-mono">
          {featureName} · {state}
        </span>
      </div>

      {/* Center: tabs */}
      <div className="flex items-center gap-1 bg-surface rounded-lg p-0.5 border border-border">
        <button
          onClick={() => onTabChange("graph")}
          className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
            activeTab === "graph"
              ? "bg-surface-overlay text-white"
              : "text-gray-500 hover:text-gray-300"
          }`}
        >
          Graph
        </button>
        <button
          onClick={() => onTabChange("flows")}
          className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
            activeTab === "flows"
              ? "bg-surface-overlay text-white"
              : "text-gray-500 hover:text-gray-300"
          }`}
        >
          Flows
        </button>
        <button
          onClick={() => onTabChange("log")}
          className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
            activeTab === "log"
              ? "bg-surface-overlay text-white"
              : "text-gray-500 hover:text-gray-300"
          }`}
        >
          Execution Log
        </button>
        <button
          onClick={() => onTabChange("files")}
          className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
            activeTab === "files"
              ? "bg-surface-overlay text-white"
              : "text-gray-500 hover:text-gray-300"
          }`}
        >
          Files
        </button>
        <button
          onClick={() => onTabChange("copilot")}
          className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
            activeTab === "copilot"
              ? "bg-surface-overlay text-white"
              : "text-gray-500 hover:text-gray-300"
          }`}
        >
          Copilot
        </button>
      </div>

      {/* Right: refresh */}
      <button
        onClick={onRefresh}
        disabled={loading}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-surface hover:bg-surface-overlay border border-border text-gray-400 hover:text-white transition-colors disabled:opacity-50"
      >
        <span className={loading ? "animate-spin" : ""}>⟳</span>
        Refresh
      </button>
    </header>
  );
}

export default memo(Header);
