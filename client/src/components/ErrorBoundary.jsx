import { Component } from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';
import { Button } from './Button.jsx';

/**
 * Top-level and route-level React error boundary preventing blank screens on unexpected runtime errors.
 */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected interface error occurred.',
    };
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
    if (typeof this.props.onReset === 'function') {
      this.props.onReset();
    } else if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-[280px] flex items-center justify-center p-6">
        <div
          role="alert"
          className="w-full max-w-md rounded-xl border border-rose-500/30 bg-card p-6 text-center shadow-[var(--shadow-elevated)] space-y-4"
        >
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-rose-500/12 border border-rose-500/25 text-rose-700 dark:text-rose-400">
            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-base font-bold text-surface-100">
              Something went wrong in this view
            </h2>
            <p className="text-xs sm:text-sm text-surface-400 leading-relaxed">
              {this.state.errorMessage}
            </p>
          </div>
          <Button
            type="button"
            variant="primary"
            size="sm"
            leftIcon={RotateCw}
            onClick={this.handleReset}
          >
            Reload Workspace
          </Button>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
