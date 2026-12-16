"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LogOut } from "lucide-react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { DashboardOverview } from "@/components/dashboard/overview";

export default function HomePage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/admin/login")
      .then((response) => response.json())
      .then((data) => setIsLoggedIn(Boolean(data.authenticated)))
      .catch(() => setIsLoggedIn(false))
      .finally(() => setCheckingSession(false));
  }, []);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!password.trim()) return;

    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (res.status === 400) {
        setError("Mat khau khong dung");
        return;
      }

      if (!res.ok) {
        setError("Dang nhap that bai");
        return;
      }

      const data = await res.json();
      if (data.success) {
        setIsLoggedIn(true);
        setPassword("");
      }
    } catch (_err) {
      setError("Loi ket noi");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      await fetch("/api/admin/login", { method: "PUT" });
      setIsLoggedIn(false);
      setPassword("");
      router.refresh();
    } catch (_error) {
      console.error("Logout error");
    } finally {
      setLoading(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800">
        <p className="text-white">Dang tải...</p>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800 p-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-lg shadow-2xl p-8">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-slate-900">SocialFlow AI</h1>
              <p className="text-slate-600 mt-2">Admin Dashboard</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Mat khau Admin
                </label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhap mat khau"
                  disabled={loading}
                  autoFocus
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              )}

              <Button
                type="submit"
                disabled={loading || !password.trim()}
                className="w-full bg-blue-600 hover:bg-blue-700"
                size="lg"
              >
                {loading ? "Dang xu ly..." : "Dang nhap"}
              </Button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout onLogout={handleLogout} loading={loading}>
      <DashboardOverview />
    </DashboardLayout>
  );
}
