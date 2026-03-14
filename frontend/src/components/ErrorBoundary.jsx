import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, info: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    this.setState({ info });
    console.error('[ErrorBoundary]', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-gray-900 border border-red-500/30 rounded-3xl p-8 text-center space-y-4">
          <div className="text-5xl">⚠️</div>
          <h1 className="text-xl font-semibold text-white">Something went wrong</h1>
          <p className="text-sm text-white/50">
            The widget encountered an unexpected error.
          </p>
          {this.state.error && (
            <pre className="text-left text-xs bg-red-500/10 border border-red-500/20 text-red-300 rounded-xl p-3 overflow-auto max-h-32">
              {this.state.error.toString()}
            </pre>
          )}
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => this.setState({ hasError: false, error: null })}
              className="px-5 py-2.5 bg-indigo-500 hover:bg-indigo-400 rounded-xl text-sm text-white font-medium transition-all"
            >
              Try Again
            </button>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-sm text-white/70 transition-all"
            >
              Reload Page
            </button>
          </div>
        </div>
      </div>
    );
  }
}
