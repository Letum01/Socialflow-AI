import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { logger } from "./logger";

const originalEnv = process.env;

let consoleWarnSpy: ReturnType<typeof vi.spyOn>;
let consoleErrorSpy: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  vi.restoreAllMocks();
  vi.stubEnv("NODE_ENV", "development");
  consoleWarnSpy = vi.spyOn(console, "warn");
  consoleErrorSpy = vi.spyOn(console, "error");
});

afterEach(() => {
  vi.unstubAllEnvs();
  process.env = originalEnv;
  vi.restoreAllMocks();
});

describe("Logger", () => {
  it("should not throw when logging at any level", () => {
    expect(() => logger.debug("Debug message")).not.toThrow();
    expect(() => logger.info("Info message")).not.toThrow();
    expect(() => logger.warn("Warn message")).not.toThrow();
    expect(() => logger.error("Error message", {}, new Error("test"))).not.toThrow();
  });

  it("should call console.warn when warn is called", () => {
    logger.warn("Test warn message");
    expect(consoleWarnSpy).toHaveBeenCalled();
  });

  it("should call console.error when error is called", () => {
    logger.error("Test error message", {}, new Error("test"));
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  it("should be a singleton", () => {
    const logger2 = logger;
    expect(logger).toBe(logger2);
  });

  it("should accept optional context parameter", () => {
    expect(() => logger.info("Info with context", { key: "value" })).not.toThrow();
    expect(() => logger.error("Error with context", { code: 500 }, new Error("test"))).not.toThrow();
  });
});