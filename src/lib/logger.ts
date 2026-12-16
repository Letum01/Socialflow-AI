/**
 * Logger service cho production.
 * Ghi log ra console trong development, có thể mở rộng để gửi đến service monitoring (Sentry, LogRocket...)
 */

export type LogLevel = "debug" | "info" | "warn" | "error";

interface LogEntry {
  level: LogLevel;
  message: string;
  context?: Record<string, unknown>;
  timestamp: string;
  url?: string;
  userId?: string;
}

function isDevelopmentMode(): boolean {
  return process.env.NODE_ENV === "development";
}

function getTimestamp(): string {
  return new Date().toISOString();
}

function getUrl(): string | undefined {
  if (typeof window !== "undefined") {
    return window.location.href;
  }
  return undefined;
}

function formatLog(entry: LogEntry): string {
  const { timestamp, level, message, context, url, userId } = entry;
  const contextStr = context ? ` | context: ${JSON.stringify(context)}` : "";
  const userStr = userId ? ` | user: ${userId}` : "";
  const urlStr = url ? ` | url: ${url}` : "";
  return `[${timestamp}] [${level.toUpperCase()}]${userStr}${urlStr} ${message}${contextStr}`;
}

export class Logger {
  private static instance: Logger;

  private constructor() {}

  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  debug(message: string, context?: Record<string, unknown>) {
    this.log("debug", message, context);
  }

  info(message: string, context?: Record<string, unknown>) {
    this.log("info", message, context);
  }

  warn(message: string, context?: Record<string, unknown>) {
    this.log("warn", message, context);
  }

  error(message: string, context?: Record<string, unknown>, error?: Error) {
    this.log("error", message, context, error);
  }

  private log(
    level: LogLevel,
    message: string,
    context?: Record<string, unknown>,
    error?: Error
  ) {
    const entry: LogEntry = {
      level,
      message,
      context,
      timestamp: getTimestamp(),
      url: getUrl(),
    };

    const formatted = formatLog(entry);

    if (isDevelopmentMode()) {
      switch (level) {
        case "debug":
          console.debug(formatted);
          break;
        case "info":
          console.info(formatted);
          break;
        case "warn":
          console.warn(formatted);
          break;
        case "error":
          console.error(formatted, error ? error.stack : "");
          break;
      }
    } else {
      // Trong production, chỉ log error và warn
      if (level === "error" || level === "warn") {
        console[level](formatted, error ? error.stack : "");
        // TODO: Gửi đến service monitoring (Sentry, LogRocket, etc.)
        // this.sendToMonitoring(entry, error);
      }
    }
  }

  // TODO: Phương thức gửi log đến external monitoring service
  async sendToMonitoring(
    _entry: LogEntry,
    _error?: Error
  ): Promise<void> {
    void _entry;
    void _error;
  }
}

export const logger = Logger.getInstance();