import { memo, useEffect, useRef } from "react";
import type { TaskDetail } from "../types";
import TaskActions from "./TaskActions";

interface TaskDetailPanelProps {
  taskId: string | null;
  task: TaskDetail | null;
  content: string | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onStatusUpdated?: () => void;
}

/**
 * Renders a task's plan markdown in a side panel.
 * Uses a simple markdown-to-HTML approach for key elements.
 */
function TaskDetailPanel({
  taskId,
  task,
  content,
  loading,
  error,
  onClose,
  onStatusUpdated,
}: TaskDetailPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [taskId]);

  if (!taskId) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-[480px] bg-surface-raised border-l border-border shadow-2xl z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <div>
          <span className="text-[10px] font-mono text-gray-500">{taskId}</span>
          <h2 className="text-md font-semibold text-white">Task Plan</h2>
        </div>
        <button
          onClick={onClose}
          className="w-8 h-8 rounded-lg bg-surface hover:bg-surface-overlay border border-border flex items-center justify-center text-gray-400 hover:text-white transition-colors"
        >
          ✕
        </button>
      </div>

      {/* Content */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-4">
        {/* Task Actions */}
        {taskId && task && (
          <div className="mb-4 pb-4 border-b border-border">
            <TaskActions
              taskId={taskId}
              task={task}
              onStatusUpdated={onStatusUpdated}
            />
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center h-32 text-gray-500">
            <span className="animate-spin mr-2">⟳</span> Loading plan...
          </div>
        )}

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm">
            {error}
          </div>
        )}

        {content && (
          <div className="prose prose-invert prose-sm max-w-none">
            <MarkdownRenderer content={content} />
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Simple markdown renderer — handles headers, lists, bold, code, tables, and horizontal rules.
 * No external dependency needed for the subset of markdown in task plans.
 */
function MarkdownRenderer({ content }: { content: string }) {
  const lines = content.split("\n");
  const elements: JSX.Element[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Headers
    if (line.startsWith("# ")) {
      elements.push(
        <h1 key={i} className="text-xl font-bold text-white mt-4 mb-2">
          {processInline(line.slice(2))}
        </h1>
      );
    } else if (line.startsWith("## ")) {
      elements.push(
        <h2 key={i} className="text-lg font-semibold text-white mt-4 mb-2">
          {processInline(line.slice(3))}
        </h2>
      );
    } else if (line.startsWith("### ")) {
      elements.push(
        <h3 key={i} className="text-md font-semibold text-gray-200 mt-3 mb-1">
          {processInline(line.slice(4))}
        </h3>
      );
    }
    // Horizontal rule
    else if (line.match(/^-{3,}$/)) {
      elements.push(
        <hr key={i} className="border-border my-3" />
      );
    }
    // Blockquote
    else if (line.startsWith("> ")) {
      elements.push(
        <blockquote
          key={i}
          className="border-l-2 border-blue-500/50 pl-3 text-gray-400 text-[12px] my-1"
        >
          {processInline(line.slice(2))}
        </blockquote>
      );
    }
    // Checklist items
    else if (line.match(/^[-*]\s\[[ x]\]/)) {
      const checked = line.includes("[x]");
      const text = line.replace(/^[-*]\s\[[ x]\]\s?/, "");
      elements.push(
        <div key={i} className="flex items-start gap-2 my-0.5 text-[12px]">
          <span
            className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center text-[10px] border ${
              checked
                ? "bg-green-500/20 border-green-500/50 text-green-400"
                : "border-gray-600 text-transparent"
            }`}
          >
            {checked ? "✓" : " "}
          </span>
          <span className={checked ? "text-gray-400 line-through" : "text-gray-300"}>
            {processInline(text)}
          </span>
        </div>
      );
    }
    // List items
    else if (line.match(/^[-*]\s/)) {
      const text = line.replace(/^[-*]\s/, "");
      elements.push(
        <div key={i} className="flex items-start gap-2 my-0.5 text-[12px]">
          <span className="text-gray-600 mt-0.5">•</span>
          <span className="text-gray-300">{processInline(text)}</span>
        </div>
      );
    }
    // Table (check for | header |)
    else if (line.startsWith("|") && line.endsWith("|")) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].startsWith("|")) {
        tableLines.push(lines[i]);
        i++;
      }
      elements.push(<TableRenderer key={i} lines={tableLines} />);
      continue; // skip the i++ at the bottom since we already advanced
    }
    // Empty line
    else if (line.trim() === "") {
      elements.push(<div key={i} className="h-2" />);
    }
    // Regular paragraph
    else {
      elements.push(
        <p key={i} className="text-[12px] text-gray-300 my-0.5">
          {processInline(line)}
        </p>
      );
    }

    i++;
  }

  return <>{elements}</>;
}

function TableRenderer({ lines }: { lines: string[] }) {
  if (lines.length < 2) return null;

  const parseRow = (line: string) =>
    line
      .split("|")
      .filter((_, i, arr) => i > 0 && i < arr.length - 1)
      .map((cell) => cell.trim());

  const headers = parseRow(lines[0]);
  // Skip separator line (line[1] is |---|---|)
  const rows = lines.slice(2).map(parseRow);

  return (
    <table className="w-full text-[11px] my-2 border-collapse">
      <thead>
        <tr>
          {headers.map((h, i) => (
            <th
              key={i}
              className="text-left text-gray-400 font-medium px-2 py-1.5 border-b border-border bg-surface/50"
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, ri) => (
          <tr key={ri}>
            {row.map((cell, ci) => (
              <td
                key={ci}
                className="text-gray-300 px-2 py-1.5 border-b border-border/30"
              >
                {processInline(cell)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/**
 * Process inline markdown: bold, code, links, strikethrough, emoji shortcodes
 */
function processInline(text: string): string {
  return text
    .replace(/`([^`]+)`/g, "⟨$1⟩") // simple code marker
    .replace(/\*\*([^*]+)\*\*/g, "$1") // bold (rendered as-is since we're in text)
    .replace(/:white_check_mark:/g, "✅")
    .replace(/:construction:/g, "🚧")
    .replace(/:hourglass:/g, "⏳");
}

export default memo(TaskDetailPanel);
