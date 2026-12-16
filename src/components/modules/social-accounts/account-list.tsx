"use client";

import { Button } from "@/components/ui/button";
import { SocialAccount } from "@/types/database";
import { CheckCircle2, XCircle, Clock, Link, RefreshCw, AlertTriangle, Check } from "lucide-react";
import { useState } from "react";

interface AccountListProps {
  accounts: SocialAccount[];
  onConnect: () => void;
  onDisconnect: (id: string) => void;
  onCheckConnection: (id: string) => Promise<void>;
  isLoading?: boolean;
}

interface TokenStatus {
  isValid: boolean;
  isExpired: boolean;
  expiresAt: string | null;
  daysUntilExpire: number | null;
  message: string;
}

export function AccountList({
  accounts,
  onConnect,
  onDisconnect,
  onCheckConnection,
  isLoading = false,
}: AccountListProps) {
  const [checkingStatus, setCheckingStatus] = useState<Set<string>>(new Set());
  const [tokenStatus, setTokenStatus] = useState<Record<string, TokenStatus>>({});

  const statusIcon = (status: boolean | null) => {
    if (status === null) return <Clock className="h-4 w-4 text-muted-foreground" />;
    return status ? (
      <CheckCircle2 className="h-4 w-4 text-green-600" />
    ) : (
      <XCircle className="h-4 w-4 text-destructive" />
    );
  };

  const checkTokenStatus = async (accountId: string) => {
    try {
      setCheckingStatus((prev) => new Set([...prev, accountId]));
      const res = await fetch("/api/social-accounts/check-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountId }),
      });
      const data = await res.json();
      setTokenStatus((prev) => ({ ...prev, [accountId]: data }));
    } catch (error) {
      console.error("Failed to check token:", error);
    } finally {
      setCheckingStatus((prev) => {
        const next = new Set(prev);
        next.delete(accountId);
        return next;
      });
    }
  };

  const refreshToken = async (accountId: string) => {
    try {
      setCheckingStatus((prev) => new Set([...prev, accountId]));
      const res = await fetch("/api/social-accounts/refresh-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountId }),
      });
      const data = await res.json();
      if (data.success) {
        await checkTokenStatus(accountId);
      } else {
        alert(data.message || "Không thể refresh token");
      }
    } catch (error) {
      console.error("Failed to refresh token:", error);
    } finally {
      setCheckingStatus((prev) => {
        const next = new Set(prev);
        next.delete(accountId);
        return next;
      });
    }
  };

  const renderTokenStatus = (account: SocialAccount) => {
    const status = tokenStatus[account.id];
    if (!status) {
      if (account.token_expires_at) {
        const expiresAt = new Date(account.token_expires_at);
        const isExpired = expiresAt <= new Date();
        return (
          <div className="flex items-center gap-2 text-sm">
            {isExpired ? (
              <>
                <AlertTriangle className="h-4 w-4 text-destructive" />
                <span className="text-destructive">Đã hết hạn</span>
              </>
            ) : (
              <>
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">
                  Hết hạn: {expiresAt.toLocaleDateString("vi-VN")}
                </span>
              </>
            )}
          </div>
        );
      }
      return (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Check className="h-4 w-4 text-green-600" />
          <span>Không có thời hạn</span>
        </div>
      );
    }

    return (
      <div className={`flex items-center gap-2 text-sm ${status.isValid ? "text-green-600" : "text-destructive"}`}>
        {status.isValid ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
        <span>{status.message}</span>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-foreground">Tài khoản mạng xã hội</h2>
        <Button onClick={onConnect} disabled={isLoading}>
          <Link className="mr-2 h-4 w-4" /> Kết nối tài khoản mới
        </Button>
      </div>

      {accounts.length === 0 ? (
        <div className="border border-dashed rounded-lg p-8 text-center bg-muted/50">
          <div className="flex flex-col items-center gap-3">
            <XCircle className="h-8 w-8 text-muted-foreground" />
            <h3 className="font-medium text-foreground">Chưa có tài khoản nào</h3>
            <p className="text-sm text-muted-foreground">
              Kết nối tài khoản Threads để bắt đầu đăng bài.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {accounts.map((account) => (
            <div
              key={account.id}
              className="flex flex-col gap-3 p-4 border rounded-lg bg-card"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {account.avatar_url ? (
                    <img
                      src={account.avatar_url}
                      alt={account.username}
                      className="h-10 w-10 rounded-full border border-border"
                    />
                  ) : (
                    <div className="h-10 w-10 rounded-full bg-border flex items-center justify-center">
                      <span className="text-sm font-medium">{account.username.charAt(0).toUpperCase()}</span>
                    </div>
                  )}
                  <div>
                    <h4 className="font-medium text-foreground">{account.username}</h4>
                    <p className="text-sm text-muted-foreground">
                      {account.platform} • {account.account_id}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {checkingStatus.has(account.id) ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    statusIcon(account.is_active)
                  )}
                </div>
              </div>
              
              <div className="pl-13">
                {renderTokenStatus(account)}
              </div>

              <div className="flex items-center gap-2 justify-end">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => checkTokenStatus(account.id)}
                  disabled={checkingStatus.has(account.id)}
                >
                  Kiểm tra Token
                </Button>
                {account.platform === "threads" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => refreshToken(account.id)}
                    disabled={checkingStatus.has(account.id)}
                    title="Làm mới token"
                  >
                    <RefreshCw className="h-4 w-4 mr-1" /> Làm mới
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => onDisconnect(account.id)}
                >
                  Ngắt kết nối
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}