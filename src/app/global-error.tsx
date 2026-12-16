"use client";

import { useEffect } from "react";
import { logger } from "@/lib/logger";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  // Ghi log lỗi toàn cục (Next.js 15 App Router)
  useEffect(() => {
    logger.error("Global error caught", {
      message: error.message,
      stack: error.stack,
    }, error);
  }, [error]);

  return (
    <html>
      <body className="flex flex-col items-center justify-center min-h-screen p-6 text-center">
        <div className="max-w-md">
          <h1 className="text-2xl font-bold text-destructive mb-4">
            Có lỗi hệ thống
          </h1>
          <p className="text-muted-foreground mb-6">
            {error.message || "Đã xảy ra lỗi không mong muốn"}
          </p>
          <button
            onClick={reset}
            className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
          >
            Trở về trang chủ
          </button>
        </div>
      </body>
    </html>
  );
}