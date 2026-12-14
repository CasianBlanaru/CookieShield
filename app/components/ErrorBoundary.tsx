'use client';

import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export default class ErrorBoundary extends React.Component<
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
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#f5f6f8] p-6">
          <div className="w-full max-w-md rounded-xl border border-[#0f1115]/14 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-[#0f1115]">
              Something went wrong
            </h2>
            <p className="mt-2 text-sm text-[#374151]">
              We encountered an application error while loading your workspace.
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="mt-5 rounded-lg bg-[#0f1115] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1f2937]"
            >
              Reload Studio
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
