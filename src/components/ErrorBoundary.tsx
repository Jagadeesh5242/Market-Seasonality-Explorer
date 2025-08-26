import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

/**
 * ErrorBoundary component to catch JavaScript errors in child components and display a fallback UI.
 */
/**
 * ErrorBoundary Props
 * @property children - React children nodes to render inside the boundary
 */
interface ErrorBoundaryProps {
  children: React.ReactNode;
}

/**
 * ErrorBoundary component to catch JavaScript errors in child components and display a fallback UI.
 * @class
 * @extends React.Component<ErrorBoundaryProps, ErrorBoundaryState>
 */
class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  /**
   * Creates an instance of ErrorBoundary.
   * @param props - ErrorBoundaryProps
   */
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  /**
   * Update state so the next render shows the fallback UI.
   * @param error - The error thrown
   */
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error, errorInfo: null };
  }

  /**
   * Log error information and update state.
   * @param error - The error thrown
   * @param errorInfo - Additional error info
   */
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({ hasError: true, error, errorInfo });
    // Optionally log error to an error reporting service
  }

  /**
   * Render fallback UI if error occurred, otherwise render children.
   */
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 32, color: '#ff6a88', background: '#23243a', borderRadius: 12, textAlign: 'center' }}>
          <h2>Something went wrong.</h2>
          <pre style={{ color: '#fff', fontSize: 14, marginTop: 16 }}>{this.state.error?.toString()}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
