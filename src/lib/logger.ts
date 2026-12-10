type LogLevel = "debug" | "info" | "warn" | "error";

const levelOrder: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

function currentMinLevel(): LogLevel {
  if (process.env.NODE_ENV === "production") return "info";
  return "debug";
}

function shouldLog(level: LogLevel): boolean {
  return levelOrder[level] >= levelOrder[currentMinLevel()];
}

function write(level: LogLevel, message: string, context?: Record<string, unknown>) {
  if (!shouldLog(level)) return;
  const payload = {
    level,
    message,
    ts: new Date().toISOString(),
    ...(context ? { context } : {}),
  };
  // Structured sink — keep a single adapter so call sites never use console.*
  const line = JSON.stringify(payload);
  if (level === "error") {
    // eslint-disable-next-line no-console -- logger sink only
    console.error(line);
    return;
  }
  if (level === "warn") {
    // eslint-disable-next-line no-console -- logger sink only
    console.warn(line);
    return;
  }
  // eslint-disable-next-line no-console -- logger sink only
  console.info(line);
}

export const logger = {
  debug: (message: string, context?: Record<string, unknown>) => write("debug", message, context),
  info: (message: string, context?: Record<string, unknown>) => write("info", message, context),
  warn: (message: string, context?: Record<string, unknown>) => write("warn", message, context),
  error: (message: string, context?: Record<string, unknown>) => write("error", message, context),
};
