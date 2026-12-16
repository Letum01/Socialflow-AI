"use client";

import * as React from "react";
import { Search, Bell, UserCircle, Menu, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export function Header({ 
  onMenuClick, 
  onLogout,
  loading 
}: { 
  onMenuClick: () => void;
  onLogout?: () => void;
  loading?: boolean;
}) {

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between px-6 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="md:hidden" onClick={onMenuClick} aria-label="Mo menu chinh">
          <Menu className="h-4 w-4" />
        </Button>
        <h1 className="hidden md:block text-xl font-bold text-foreground">
          SocialFlowAI
        </h1>
      </div>

      <div className="hidden lg:flex lg:items-center lg:w-1/2 lg:max-w-[600px]">
        <div className="relative w-full">
          <Search className="absolute left-2.5 top-1/2 -mt-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="search"
            placeholder="Tim kiem..."
            className={cn(
              "w-full rounded-md border border-input bg-background px-4 py-2 pl-10 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            )}
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" aria-label="Thong bao">
          <Bell className="h-4 w-4" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Menu tai khoan">
              <UserCircle className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Tai khoan</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Cai dat</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onLogout} disabled={loading} className="text-red-600">
              <LogOut className="mr-2 h-4 w-4" />
              {loading ? "Dang dang xuat..." : "Dang xuat"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
