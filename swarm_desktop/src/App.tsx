import { useState, useCallback } from "react";
import { useFeatureState } from "./hooks/useFeatureState";
import { useTaskPlan } from "./hooks/useTaskPlan";
import { useDesignFlows } from "./hooks/useDesignFlows";
import Header from "./components/Header";
import StatePanel from "./components/StatePanel";
import GraphView from "./components/GraphView";
import DesignFlowView from "./components/DesignFlowView";
import ExecutionLog from "./components/ExecutionLog";
import TaskDetailPanel from "./components/TaskDetailPanel";
import LoadingScreen from "./components/LoadingScreen";
import ErrorScreen from "./components/ErrorScreen";
import CopilotTestPage from "./components/CopilotTestPage";
import FileBrowser from "./components/FileBrowser";

type Tab = "graph" | "flows" | "log" | "copilot" | "files";

export default function App() {
  const { state, executionLog, loading, error, refresh, lastEvent } =
    useFeatureState();
  const {
    content: taskPlanContent,
    loading: taskPlanLoading,
    error: taskPlanError,
    loadPlan,
    clearPlan,
  } = useTaskPlan();
  const { flowsData } = useDesignFlows();

  const [activeTab, setActiveTab] = useState<Tab>("graph");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const handleTaskSelect = useCallback(
    (taskId: string) => {
      setSelectedTaskId(taskId);
      if (state) {
        const task = state.plans_phases_details[taskId];
        if (task?.file) {
          loadPlan(task.file);
        }
      }
    },
    [state, loadPlan]
  );

  const handleCloseDetail = useCallback(() => {
    setSelectedTaskId(null);
    clearPlan();
  }, [clearPlan]);

  // Loading state
  if (loading && !state) {
    return <LoadingScreen />;
  }

  // Error state
  if (error && !state) {
    return <ErrorScreen error={error} onRetry={refresh} />;
  }

  // No state file found
  if (!state) {
    return <ErrorScreen error="No feature state found" onRetry={refresh} />;
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-surface">
      <Header
        featureName={state.feature_name}
        state={state.state}
        onRefresh={refresh}
        loading={loading}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Left sidebar */}
        <aside className="w-[300px] shrink-0 border-r border-border overflow-y-auto p-3">
          <StatePanel featureState={state} lastEvent={lastEvent} />
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-hidden">
          {activeTab === "graph" ? (
            <GraphView featureState={state} onTaskSelect={handleTaskSelect} />
          ) : activeTab === "flows" ? (
            flowsData ? (
              <DesignFlowView flowsData={flowsData} />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500 text-sm">
                No design flows found
              </div>
            )
          ) : activeTab === "log" ? (
            <ExecutionLog entries={executionLog} />
          ) : activeTab === "files" ? (
            <FileBrowser onRefresh={refresh} />
          ) : (
            <CopilotTestPage />
          )}
        </main>
      </div>

      {/* Task detail slide-over panel */}
      <TaskDetailPanel
        taskId={selectedTaskId}
        task={selectedTaskId && state ? state.plans_phases_details[selectedTaskId] : null}
        content={taskPlanContent}
        loading={taskPlanLoading}
        error={taskPlanError}
        onClose={handleCloseDetail}
        onStatusUpdated={refresh}
      />
    </div>
  );
}
