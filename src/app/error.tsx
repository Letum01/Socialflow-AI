"use client";

import { useEffect } from "react";
import { logger } from "@/lib/logger";

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  // Ghi log lỗi route
  useEffect(() => {
    logger.error("Route error caught", {
      message: error.message,
      stack: error.stack,
    }, error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-6">
      <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-6 mb-6">
        <h2 className="text-lg font-semibold text-foreground mb-2">
          Có lỗi xảy ra
        </h2>
        <p className="text-muted-foreground mb-4 max-w-md">
          {error.message || "Lỗi không xác định"}
        </p>
      </div>
      <button
        onClick={reset}
        className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
      >
        Thử lại
      </button>
    </div>
  );
}