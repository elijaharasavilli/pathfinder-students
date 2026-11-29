import { Component, type ReactNode } from "react";

/** Catches WebGL context creation failures so the page falls back instead of going blank. */
export class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch(err: unknown) {
    console.warn("Particle scene disabled:", err instanceof Error ? err.message : err);
  }
  override render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
