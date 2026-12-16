"use client";

import { useEffect, useState } from "react";
import { useWorkspace } from "@/components/providers/workspace-provider";

export default function ActivityLogPage() {
  const { workspaceId } = useWorkspace();
  const [logs, setLogs] = useState<unknown[]>([]);
  useEffect(() => { if (workspaceId) fetch(`/api/activity-logs?workspaceId=${workspaceId}`).then((r) => r.json()).then((d) => setLogs(d.logs || [])); }, [workspaceId]);
  return <section className="space-y-4"><h1 className="text-2xl font-bold">Nhật ký hoạt động</h1><pre className="overflow-auto rounded border p-4 text-sm">{JSON.stringify(logs, null, 2)}</pre></section>;
}
