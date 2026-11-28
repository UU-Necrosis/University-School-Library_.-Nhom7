"use client";

import React from "react";
import { useAuth } from "@/context/AuthContext";
import { Menu, LogOut, Radio } from "lucide-react";

interface AdminTopbarProps {
  onOpenMobile: () => void;
  title?: string;
  subtitle?: string;
}

export const AdminTopbar: React.FC<AdminTopbarProps> = ({
  onOpenMobile,
  title = "Tổng quan Quản trị & Hoạt động Thư viện",
  subtitle = "Trung tâm Giám sát Lưu thông, Phiếu Giữ Chỗ & Tình Trạng Tài Liệu",
}) => {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 h-15 flex items-center justify-between gap-4">
      {/* Left section: Hamburger on mobile + Title & Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobile}
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
          aria-label="Mở Menu Điều Hướng"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-sm sm:text-base font-bold text-[#022448] truncate tracking-tight">
              {title}
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Trực tuyến</span>
            </span>
          </div>
          <p className="hidden md:block text-[11px] text-slate-500 truncate mt-0.5">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Right section: System Status & User Action */}
      <div className="flex items-center gap-3 shrink-0">
        {/* Librarian badge */}
        <div className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-slate-200">
          <div className="text-right">
            <p className="text-xs font-bold text-slate-800 leading-tight">
              {user?.name || "Thủ thư"}
            </p>
            <span className="text-[10px] font-mono text-slate-500">
              {user?.code || user?.email || "LIB-2026"}
            </span>
          </div>
          <div className="w-8 h-8 rounded-full bg-[#022448] text-white font-bold flex items-center justify-center text-xs shadow-xs">
            {user?.name ? user.name.charAt(0).toUpperCase() : "T"}
          </div>
        </div>

        {/* Quick Logout Button */}
        <button
          type="button"
          onClick={logout}
          title="Đăng xuất"
          className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
