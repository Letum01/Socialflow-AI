"use client";

import { Component, ErrorInfo, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { logger } from "@/lib/logger";

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error,
      errorInfo: null,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    this.setState({ errorInfo });

    // Ghi log lỗi
    logger.error("React Error Boundary caught an error", {
      componentStack: errorInfo.componentStack,
    }, error);

    // Gọi callback nếu có
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  reset(): void {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  }

  render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-6">
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-6 mb-6">
            <AlertTriangle className="mb-3 h-8 w-8 text-destructive" />
            <h2 className="text-lg font-semibold text-foreground">
              Có lỗi xảy ra
            </h2>
            <p className="text-muted-foreground mt-2 max-w-md">
              {this.state.error?.message || "Lỗi không xác định"}
            </p>
          </div>
          <Button
            onClick={() => this.reset()}
            className="flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" /> Thử lại
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}

interface ErrorFallbackProps {
  error: Error;
  reset: () => void;
}

export function ErrorFallback({ error, reset }: ErrorFallbackProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-6">
      <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-6 mb-6">
        <AlertTriangle className="mb-3 h-8 w-8 text-destructive" />
        <h2 className="text-lg font-semibold text-foreground">
          Có lỗi xảy ra
        </h2>
        <p className="text-muted-foreground mt-2 max-w-md">
          {error.message || "Lỗi không xác định"}
        </p>
      </div>
      <Button
        onClick={reset}
        className="flex items-center gap-2"
      >
        <RefreshCw className="h-4 w-4" /> Thử lại
      </Button>
    </div>
  );
}