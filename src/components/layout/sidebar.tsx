"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./theme-toggle";
import {
  LayoutDashboard,
  Users,
  Package,
  Image as ImageIcon,
  Bot,
  FileText,
  Calendar,
  Share2,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Tổng quan", href: "/", icon: LayoutDashboard },
  { name: "Không gian làm việc", href: "/workspace", icon: Users },
  { name: "Sản phẩm", href: "/products", icon: Package },
  { name: "Thư viện Media", href: "/media", icon: ImageIcon },
  { name: "AI Content Studio", href: "/ai-studio", icon: Bot },
  { name: "Bài viết", href: "/posts", icon: FileText },
  { name: "Lịch đăng bài", href: "/calendar", icon: Calendar },
  { name: "Chiến dịch", href: "/campaigns", icon: Share2 },
  { name: "Tài khoản mạng xã hội", href: "/social-accounts", icon: Users },
  { name: "Phân tích", href: "/analytics", icon: BarChart3 },
  { name: "Nhật ký hoạt động", href: "/activity-log", icon: FileText },
  { name: "Cài đặt", href: "/settings", icon: Settings },
];

interface SidebarProps {
  isCollapsed?: boolean;
  onToggle?: () => void;
  className?: string;
}

export function Sidebar({ isCollapsed = false, onToggle, className }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "flex flex-col h-full shrink-0 transition-all duration-300 border-r border-border bg-background",
        isCollapsed ? "w-16" : "w-64",
        className
      )}
    >
      <div className="flex items-center justify-between h-16 px-4 border-b border-border">
        {!isCollapsed && (
          <Link href="/" className="text-xl font-bold text-foreground">
            SocialFlowAI
          </Link>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          aria-label={isCollapsed ? "Mở rộng menu" : "Thu gọn menu"}
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>

      <nav className="flex-1 space-y-1 p-3 overflow-y-auto">
        {navigation.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link key={item.name} href={item.href} className="block">
              <Button
                variant={isActive ? "default" : "ghost"}
                size="default"
                className={cn(
                  "w-full justify-start gap-3 text-left",
                  isCollapsed && "justify-center px-2",
                  isActive && "bg-primary text-primary-foreground"
                )}
                asChild={false}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!isCollapsed && <span className="truncate">{item.name}</span>}
              </Button>
            </Link>
          );
        })}
      </nav>

      <div className="h-16 border-t border-border p-3 flex items-center justify-between">
        <ThemeToggle />
      </div>
    </aside>
  );
}