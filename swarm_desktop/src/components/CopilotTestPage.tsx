import { useState, useRef, useEffect, useCallback } from "react";
import {
  copilotCreateSession,
  copilotSendAndWait,
  copilotDestroySession,
  copilotPing,
  onCopilotEvent,
  launchVSCodeChat,
} from "../api/electron";
import type { CopilotEvent } from "../api/electron";

interface Message {
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: number;
}

export default function CopilotTestPage() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<
    "disconnected" | "connecting" | "connected" | "error"
  >("disconnected");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [streamBuffer, setStreamBuffer] = useState("");

  // VS Code launch state
  const [vsPrompt, setVsPrompt] = useState("");
  const [vsMode, setVsMode] = useState<string>("agent");
  const [vsLaunching, setVsLaunching] = useState(false);
  const [vsStatus, setVsStatus] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamBuffer]);

  // Subscribe to streaming events
  useEffect(() => {
    const unsub = onCopilotEvent((event: CopilotEvent) => {
      if (event.type === "assistant.message_delta" && event.content) {
        setStreamBuffer((prev) => prev + event.content);
      }
      if (event.type === "assistant.message") {
        // Final message arrives — handled by sendAndWait result
      }
    });
    return unsub;
  }, []);

  const addSystemMessage = useCallback((content: string) => {
    setMessages((prev) => [
      ...prev,
      { role: "system", content, timestamp: Date.now() },
    ]);
  }, []);

  // ── Connect (create session) ──
  const handleConnect = async () => {
    setStatus("connecting");
    setErrorMsg(null);

    try {
      // Ping first to start the client
      const pingResult = await copilotPing();
      if (!pingResult.ok) {
        throw new Error(pingResult.error ?? "Ping failed");
      }
      addSystemMessage("Copilot client started. Creating session...");

      const result = await copilotCreateSession({ model: "gpt-4o" });
      if (!result.ok || !result.sessionId) {
        throw new Error(result.error ?? "Failed to create session");
      }

      setSessionId(result.sessionId);
      setStatus("connected");
      addSystemMessage(
        `Session created (${result.sessionId.slice(0, 8)}...). You can now send messages.`
      );
    } catch (e: any) {
      setStatus("error");
      setErrorMsg(e.message ?? String(e));
      addSystemMessage(`Error: ${e.message ?? String(e)}`);
    }
  };

  // ── Disconnect (destroy session) ──
  const handleDisconnect = async () => {
    if (sessionId) {
      await copilotDestroySession(sessionId);
      addSystemMessage("Session destroyed.");
    }
    setSessionId(null);
    setStatus("disconnected");
  };

  // ── Send message ──
  const handleSend = async () => {
    if (!sessionId || !input.trim() || loading) return;

    const prompt = input.trim();
    setInput("");
    setLoading(true);
    setStreamBuffer("");

    setMessages((prev) => [
      ...prev,
      { role: "user", content: prompt, timestamp: Date.now() },
    ]);

    try {
      const result = await copilotSendAndWait({
        sessionId,
        prompt,
        timeout: 60_000,
      });

      if (!result.ok) {
        throw new Error(result.error ?? "Send failed");
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: result.content ?? "(empty response)",
          timestamp: Date.now(),
        },
      ]);
    } catch (e: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: "system",
          content: `Error: ${e.message ?? String(e)}`,
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setLoading(false);
      setStreamBuffer("");
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const statusColor = {
    disconnected: "bg-gray-500",
    connecting: "bg-yellow-500 animate-pulse",
    connected: "bg-green-500",
    error: "bg-red-500",
  }[status];

  // ── Launch in VS Code ──
  const handleLaunchVSCode = async () => {
    if (!vsPrompt.trim()) return;
    setVsLaunching(true);
    setVsStatus(null);
    try {
      const result = await launchVSCodeChat({
        prompt: vsPrompt.trim(),
        mode: vsMode,
        reuseWindow: true,
      });
      if (result.ok) {
        setVsStatus("✓ Launched in VS Code");
        // Don't clear prompt so user can re-launch with edits
      } else {
        setVsStatus(`✗ ${result.error || "Failed to launch"}`);
      }
    } catch (e: any) {
      setVsStatus(`✗ ${e.message || "Unknown error"}`);
    } finally {
      setVsLaunching(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-surface">
      {/* ── Toolbar ── */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-surface-raised">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${statusColor}`} />
          <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
            {status}
          </span>
        </div>

        <div className="flex-1" />

        {status === "disconnected" || status === "error" ? (
          <button
            onClick={handleConnect}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-accent-blue/20 text-accent-blue hover:bg-accent-blue/30 border border-accent-blue/30 transition-colors"
          >
            Connect
          </button>
        ) : status === "connecting" ? (
          <span className="text-xs text-yellow-400">Connecting...</span>
        ) : (
          <button
            onClick={handleDisconnect}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30 transition-colors"
          >
            Disconnect
          </button>
        )}

        {sessionId && (
          <span className="text-[10px] text-gray-600 font-mono">
            {sessionId.slice(0, 12)}...
          </span>
        )}
      </div>

      {errorMsg && (
        <div className="px-4 py-2 bg-red-500/10 border-b border-red-500/30 text-xs text-red-400">
          {errorMsg}
        </div>
      )}

      {/* ── Messages ── */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {/* ── VS Code Launch Card ── */}
        <div className="rounded-xl border border-border bg-surface-raised p-5 mb-4">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg">⚡</span>
            <h3 className="text-sm font-semibold text-gray-200">
              Launch in VS Code Copilot
            </h3>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent-blue/20 text-accent-blue font-mono">
              code chat
            </span>
          </div>

          <div className="space-y-3">
            {/* Mode selector */}
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-500 w-12">Mode</label>
              <div className="flex gap-1">
                {["agent", "ask", "edit"].map((m) => (
                  <button
                    key={m}
                    onClick={() => setVsMode(m)}
                    className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                      vsMode === m
                        ? "bg-accent-blue/30 text-accent-blue border border-accent-blue/40"
                        : "bg-surface text-gray-500 border border-border hover:text-gray-300"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Prompt textarea */}
            <textarea
              value={vsPrompt}
              onChange={(e) => setVsPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault();
                  handleLaunchVSCode();
                }
              }}
              placeholder="Enter your prompt... (⌘+Enter to launch)"
              rows={4}
              className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-gray-200 placeholder-gray-600 resize-none focus:outline-none focus:border-accent-blue/50"
            />

            {/* Launch button + status */}
            <div className="flex items-center gap-3">
              <button
                onClick={handleLaunchVSCode}
                disabled={!vsPrompt.trim() || vsLaunching}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-accent-blue text-white hover:bg-accent-blue/80 transition-colors disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {vsLaunching ? (
                  <>
                    <span className="animate-spin">⟳</span>
                    Launching...
                  </>
                ) : (
                  <>
                    <span>🚀</span>
                    Launch in VS Code
                  </>
                )}
              </button>

              {vsStatus && (
                <span
                  className={`text-xs ${
                    vsStatus.startsWith("✓")
                      ? "text-green-400"
                      : "text-red-400"
                  }`}
                >
                  {vsStatus}
                </span>
              )}

              <span className="text-[10px] text-gray-600 ml-auto">
                ⌘+Enter to launch
              </span>
            </div>
          </div>
        </div>

        {/* ── Chat Messages (SDK) ── */}
        {messages.length === 0 && !streamBuffer && !loading && (
          <div className="flex flex-col items-center justify-center py-8 text-center gap-3">
            <p className="text-xs text-gray-600 max-w-md">
              Or use the <strong>Connect</strong> button above to start an
              in-app Copilot SDK session.
            </p>
          </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[75%] rounded-lg px-3 py-2 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-accent-blue/20 text-blue-200 border border-accent-blue/20"
                  : msg.role === "assistant"
                    ? "bg-surface-overlay text-gray-200 border border-border"
                    : "bg-surface-raised text-gray-500 border border-border text-xs italic"
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-mono text-gray-600 uppercase">
                  {msg.role}
                </span>
                <span className="text-[10px] text-gray-700">
                  {new Date(msg.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <pre className="whitespace-pre-wrap font-sans">{msg.content}</pre>
            </div>
          </div>
        ))}

        {/* Streaming buffer */}
        {loading && streamBuffer && (
          <div className="flex justify-start">
            <div className="max-w-[75%] rounded-lg px-3 py-2 text-sm bg-surface-overlay text-gray-300 border border-accent-purple/30 animate-pulse">
              <div className="text-[10px] font-mono text-accent-purple mb-1">
                streaming...
              </div>
              <pre className="whitespace-pre-wrap font-sans">
                {streamBuffer}
              </pre>
            </div>
          </div>
        )}

        {loading && !streamBuffer && (
          <div className="flex justify-start">
            <div className="rounded-lg px-3 py-2 bg-surface-overlay border border-border">
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span className="animate-spin">⟳</span>
                Waiting for response...
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* ── Input ── */}
      <div className="border-t border-border bg-surface-raised p-3">
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              status === "connected"
                ? "Type a message... (Enter to send, Shift+Enter for newline)"
                : "Connect to start chatting"
            }
            disabled={status !== "connected" || loading}
            rows={1}
            className="flex-1 bg-surface border border-border rounded-lg px-3 py-2 text-sm text-gray-200 placeholder-gray-600 resize-none focus:outline-none focus:border-accent-blue/50 disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <button
            onClick={handleSend}
            disabled={!sessionId || !input.trim() || loading}
            className="px-4 py-2 rounded-lg text-xs font-medium bg-accent-blue text-white hover:bg-accent-blue/80 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
