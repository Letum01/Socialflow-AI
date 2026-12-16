"use client";

import Link from "next/link";
import { Calendar, FileText, Image, Share2, BarChart3, Bot } from "lucide-react";

const cards = [
  { href: "/posts", label: "Bài viết", description: "Tạo, duyệt và đăng nội dung", icon: FileText },
  { href: "/calendar", label: "Lịch đăng bài", description: "Lên lịch đăng theo giờ Việt Nam", icon: Calendar },
  { href: "/media", label: "Thư viện Media", description: "Upload và quản lý ảnh", icon: Image },
  { href: "/social-accounts", label: "Tài khoản mạng xã hội", description: "Kết nối Threads, Facebook, Instagram", icon: Share2 },
  { href: "/ai-studio", label: "AI Content Studio", description: "Tạo caption bằng AI", icon: Bot },
  { href: "/analytics", label: "Phân tích", description: "Theo dõi hiệu quả nội dung", icon: BarChart3 },
];

export function DashboardOverview() {
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Tổng quan</h1>
        <p className="text-muted-foreground">Quản lý nội dung và lịch đăng SocialFlow AI.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ href, label, description, icon: Icon }) => (
          <Link key={href} href={href} className="rounded-lg border bg-card p-5 transition-colors hover:bg-muted">
            <Icon className="mb-4 h-6 w-6 text-primary" />
            <h2 className="font-semibold">{label}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
