import React from 'react';
import { ShieldAlert, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Une erreur inattendue est survenue.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      let friendlyMessage = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string };
        if (parsed?.error) {
          friendlyMessage = parsed.error;
        }
      } catch {
        // Not JSON error info
      }

      return (
        <div className="min-h-screen bg-[#080B14] text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-[#101A35] border border-white/10 p-8 text-center">
            <div className="w-12 h-12 rounded-xl bg-[#1769FF]/15 text-[#1769FF] flex items-center justify-center mx-auto mb-5">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-semibold mb-2">Service momentanément interrompu</h1>
            <p className="text-sm text-[#AAB2C5] mb-6 leading-relaxed">{friendlyMessage}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1769FF] hover:bg-[#1769FF]/90 text-sm font-medium text-white transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Recharger l’application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
