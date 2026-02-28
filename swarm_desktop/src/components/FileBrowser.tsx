import { memo, useState, useEffect, useCallback } from "react";
import type { DirEntry } from "../types";
import {
  listDirectoryTree,
  readStateFile,
  writeStateFile,
  launchVSCodeChat,
} from "../api/electron";

interface FileBrowserProps {
  /** Called when refresh needed after a file write */
  onRefresh?: () => void;
}

interface TreeNode extends DirEntry {
  children?: TreeNode[];
  expanded?: boolean;
  loaded?: boolean;
}

function FileBrowser({ onRefresh }: FileBrowserProps) {
  const [tree, setTree] = useState<TreeNode[]>([]);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [fileContent, setFileContent] = useState<string>("");
  const [editMode, setEditMode] = useState(false);
  const [editBuffer, setEditBuffer] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load root entries
  const loadRoot = useCallback(async () => {
    try {
      setLoading(true);
      const entries = await listDirectoryTree("");
      setTree(
        entries.map((e) => ({
          ...e,
          expanded: false,
          loaded: false,
          children: e.isDirectory ? [] : undefined,
        }))
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRoot();
  }, [loadRoot]);

  // Expand / collapse directory
  const toggleDir = useCallback(async (nodePath: string) => {
    setTree((prev) => {
      // If already expanded, just collapse
      const node = findNode(prev, nodePath);
      if (node?.expanded) {
        return updateNode(prev, nodePath, { expanded: false });
      }
      // If already loaded, just expand
      if (node?.loaded) {
        return updateNode(prev, nodePath, { expanded: true });
      }
      return prev; // Will load below
    });

    // Check if we need to load
    const node = findNode(tree, nodePath);
    if (!node || node.loaded) {
      // If not loaded, just expand
      if (node?.loaded) return;
    }

    try {
      const entries = await listDirectoryTree(nodePath);
      const children: TreeNode[] = entries.map((e) => ({
        ...e,
        expanded: false,
        loaded: false,
        children: e.isDirectory ? [] : undefined,
      }));
      setTree((prev) =>
        updateNode(prev, nodePath, { expanded: true, loaded: true, children })
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [tree]);

  // Select a file
  const handleFileClick = useCallback(async (filePath: string) => {
    try {
      setSelectedFile(filePath);
      setEditMode(false);
      const content = await readStateFile(filePath);
      setFileContent(content);
      setEditBuffer(content);
    } catch (e) {
      setFileContent(`Error: ${e instanceof Error ? e.message : String(e)}`);
    }
  }, []);

  // Save edited file
  const handleSave = useCallback(async () => {
    if (!selectedFile) return;
    try {
      setSaving(true);
      await writeStateFile(selectedFile, editBuffer);
      setFileContent(editBuffer);
      setEditMode(false);
      onRefresh?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  }, [selectedFile, editBuffer, onRefresh]);

  // Create New Revision
  const handleCreateRevision = useCallback(async () => {
    await launchVSCodeChat({
      prompt:
        "Create a new revision for this feature. Read the current state files in .swarm_state/ and create a new numbered revision snapshot under .swarm_state/revisions/ following the existing revision structure and guidelines in .swarm_state/revisions/README.md.",
      mode: "orchestrator",
      reuseWindow: true,
    });
  }, []);

  const isRevisionFile = selectedFile?.startsWith("revisions") ?? false;

  return (
    <div className="flex flex-col h-full">
      {/* Header with Create Revision button */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          State Files
        </h3>
        <button
          onClick={handleCreateRevision}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-accent-purple/10 hover:bg-accent-purple/20 border border-accent-purple/30 text-purple-400 hover:text-purple-300 transition-colors"
        >
          <span>+</span> New Revision
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Tree sidebar */}
        <div className="w-[220px] shrink-0 border-r border-border overflow-y-auto p-2">
          {loading ? (
            <div className="text-gray-500 text-xs p-2">Loading...</div>
          ) : (
            <TreeView
              nodes={tree}
              selectedFile={selectedFile}
              onToggleDir={toggleDir}
              onFileClick={handleFileClick}
              depth={0}
            />
          )}
        </div>

        {/* File viewer / editor */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {selectedFile ? (
            <>
              {/* File header bar */}
              <div className="flex items-center justify-between px-4 py-2 border-b border-border shrink-0">
                <span className="text-[11px] font-mono text-gray-400 truncate">
                  {selectedFile}
                </span>
                <div className="flex items-center gap-2">
                  {editMode && !isRevisionFile && (
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-accent-green/10 hover:bg-accent-green/20 border border-accent-green/30 text-green-400 hover:text-green-300 transition-colors disabled:opacity-50"
                    >
                      {saving ? "Saving..." : "Save"}
                    </button>
                  )}
                  {!isRevisionFile && (
                    <button
                      onClick={() => {
                        setEditMode(!editMode);
                        setEditBuffer(fileContent);
                      }}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                        editMode
                          ? "bg-blue-500/10 border-blue-500/30 text-blue-400"
                          : "bg-surface hover:bg-surface-overlay border-border text-gray-400 hover:text-white"
                      }`}
                    >
                      {editMode ? "Cancel" : "Edit"}
                    </button>
                  )}
                  {isRevisionFile && (
                    <span className="text-[10px] text-gray-500 italic">
                      Read-only (revision snapshot)
                    </span>
                  )}
                </div>
              </div>

              {/* Content area */}
              <div className="flex-1 overflow-auto p-4">
                {editMode && !isRevisionFile ? (
                  <textarea
                    value={editBuffer}
                    onChange={(e) => setEditBuffer(e.target.value)}
                    className="w-full h-full bg-surface border border-border rounded-lg p-3 text-[12px] font-mono text-gray-300 resize-none focus:outline-none focus:border-blue-500/50"
                    spellCheck={false}
                  />
                ) : (
                  <pre className="text-[12px] font-mono text-gray-300 whitespace-pre-wrap break-words">
                    {fileContent}
                  </pre>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500 text-sm">
              Select a file to view
            </div>
          )}
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="flex items-center justify-between px-4 py-2 bg-red-500/10 border-t border-red-500/30">
          <span className="text-[11px] text-red-400">{error}</span>
          <button
            onClick={() => setError(null)}
            className="text-red-400 hover:text-red-300 text-xs"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}

// ── Recursive tree view ──

interface TreeViewProps {
  nodes: TreeNode[];
  selectedFile: string | null;
  onToggleDir: (path: string) => void;
  onFileClick: (path: string) => void;
  depth: number;
}

function TreeView({
  nodes,
  selectedFile,
  onToggleDir,
  onFileClick,
  depth,
}: TreeViewProps) {
  return (
    <>
      {nodes
        .sort((a, b) => {
          // Directories first, then alphabetical
          if (a.isDirectory && !b.isDirectory) return -1;
          if (!a.isDirectory && b.isDirectory) return 1;
          return a.name.localeCompare(b.name);
        })
        .map((node) => (
          <div key={node.path}>
            <button
              onClick={() =>
                node.isDirectory
                  ? onToggleDir(node.path)
                  : onFileClick(node.path)
              }
              className={`w-full flex items-center gap-1.5 px-2 py-1 rounded text-[11px] text-left transition-colors ${
                selectedFile === node.path
                  ? "bg-blue-500/10 text-blue-400"
                  : "text-gray-400 hover:text-gray-200 hover:bg-surface-overlay"
              }`}
              style={{ paddingLeft: `${depth * 14 + 8}px` }}
            >
              <span className="text-[10px] shrink-0">
                {node.isDirectory
                  ? node.expanded
                    ? "▾"
                    : "▸"
                  : fileIcon(node.name)}
              </span>
              <span className="truncate">{node.name}</span>
            </button>
            {node.isDirectory && node.expanded && node.children && (
              <TreeView
                nodes={node.children}
                selectedFile={selectedFile}
                onToggleDir={onToggleDir}
                onFileClick={onFileClick}
                depth={depth + 1}
              />
            )}
          </div>
        ))}
    </>
  );
}

function fileIcon(name: string): string {
  if (name.endsWith(".json")) return "{}";
  if (name.endsWith(".md")) return "📄";
  return "·";
}

// ── Helper: find a node in tree ──

function findNode(nodes: TreeNode[], targetPath: string): TreeNode | null {
  for (const node of nodes) {
    if (node.path === targetPath) return node;
    if (node.children) {
      const found = findNode(node.children, targetPath);
      if (found) return found;
    }
  }
  return null;
}

// ── Helper: update a node in tree immutably ──

function updateNode(
  nodes: TreeNode[],
  targetPath: string,
  patch: Partial<TreeNode>
): TreeNode[] {
  return nodes.map((node) => {
    if (node.path === targetPath) {
      return { ...node, ...patch };
    }
    if (node.children) {
      return { ...node, children: updateNode(node.children, targetPath, patch) };
    }
    return node;
  });
}

export default memo(FileBrowser);
