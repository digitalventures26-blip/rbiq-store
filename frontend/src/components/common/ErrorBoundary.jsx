import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Page crashed:', error, info?.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">Something went wrong</h1>
        <p className="mt-2 text-slate-500">Please reload the page. If it keeps happening, contact support.</p>
        {import.meta.env.DEV && (
          <pre className="mt-6 overflow-x-auto rounded-2xl bg-red-50 p-4 text-left text-xs text-red-700">{String(this.state.error?.stack || this.state.error)}</pre>
        )}
        <button className="mt-6 rounded-full bg-brand-navy px-6 py-3 text-sm font-semibold text-white" onClick={() => window.location.reload()}>Reload</button>
      </div>
    );
  }
}