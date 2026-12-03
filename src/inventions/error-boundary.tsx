"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode; inventionTitle: string };
type State = { hasError: boolean };

export class InventionErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Erreur dans une invention :", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-xl border border-amber-300/20 bg-amber-200/5 p-6">
          <p className="font-semibold text-amber-100">Cette invention rencontre un problème.</p>
          <p className="mt-2 text-sm text-slate-300">
            L&apos;équipe peut continuer à explorer le reste du musée. Réessayez plus tard ou signalez le problème.
          </p>
          <button
            className="button-secondary mt-4"
            onClick={() => this.setState({ hasError: false })}
            type="button"
          >
            Réessayer
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
