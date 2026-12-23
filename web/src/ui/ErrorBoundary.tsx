import { tr } from "../i18n";
import { Component, type ReactNode } from "react";

/** A render crash shows a calm message instead of a blank page or a stack trace. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "1rem", textAlign: "center" }}>
        <div><h1>{tr("Something went wrong")}</h1><p>{tr("Please reload the page. If it keeps happening, contact support.")}</p>
          <button className="btn gold" onClick={() => location.assign("/")}>{tr("Back to home")}</button></div>
      </div>
    );
  }
}
