import React, { Component, type ReactNode } from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles/index.css";

// Error boundary to catch React rendering crashes
class ErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("[swarm_desktop] React crashed:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: "flex", flexDirection: "column", alignItems: "center",
          justifyContent: "center", height: "100vh", background: "#0f1117",
          color: "#fff", fontFamily: "monospace", padding: 32, textAlign: "center",
        }}>
          <h1 style={{ color: "#ef4444", marginBottom: 16 }}>Swarm Desktop crashed</h1>
          <pre style={{
            background: "#1c2030", padding: 16, borderRadius: 8,
            maxWidth: 600, overflow: "auto", fontSize: 13, color: "#94a3b8",
          }}>
            {this.state.error?.message}\n{this.state.error?.stack}
          </pre>
          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: 16, padding: "8px 16px", background: "#3b82f6",
              color: "#fff", border: "none", borderRadius: 8, cursor: "pointer",
            }}
          >
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
