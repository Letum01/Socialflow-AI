"use client";

import { useEffect, useState } from "react";
import { useWorkspace } from "@/components/providers/workspace-provider";

export default function AnalyticsPage() {
  const { workspaceId } = useWorkspace();
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  useEffect(() => { if (workspaceId) fetch(`/api/analytics?workspaceId=${workspaceId}&summary=true`).then((r) => r.json()).then(setData); }, [workspaceId]);
  return <section className="space-y-4"><h1 className="text-2xl font-bold">Phân tích</h1><pre className="overflow-auto rounded border p-4 text-sm">{JSON.stringify(data || {}, null, 2)}</pre></section>;
}
