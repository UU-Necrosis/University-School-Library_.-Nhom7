"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ShieldAlert, Loader2 } from "lucide-react";

interface AdminGuardProps {
  children: React.ReactNode;
}

export const AdminGuard: React.FC<AdminGuardProps> = ({ children }) => {
  const { user, authStatus } = useAuth();
  const router = useRouter();
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    if (authStatus === "unauthenticated") {
      router.replace("/login?redirect=/admin");
      return;
    }

    if (authStatus === "authenticated" && user) {
      const allowedRoles = ["ADMIN", "LIBRARIAN", "STAFF"];
      if (!allowedRoles.includes(user.role)) {
        setDenied(true);
        const timer = setTimeout(() => {
          router.replace("/");
        }, 2200);
        return () => clearTimeout(timer);
      }
    }
  }, [authStatus, user, router]);

  if (authStatus === "loading") {
    return (
      <div className="min-h-screen bg-[#f8f9ff] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-[#022448] flex items-center justify-center text-white shadow-lg mb-4 animate-pulse">
          <Loader2 className="w-8 h-8 animate-spin text-[#d5e3ff]" />
        </div>
        <h3 className="font-headline-display text-xl font-bold text-[#022448]">
          UniLibrary Admin Portal
        </h3>
        <p className="text-sm text-slate-500 mt-1 max-w-sm">
          Đang xác thực thông tin quyền hạn và chứng chỉ ca trực thủ thư...
        </p>
      </div>
    );
  }

  if (denied) {
    return (
      <div className="min-h-screen bg-[#f8f9ff] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-red-100 border border-red-200 flex items-center justify-center text-red-600 shadow-md mb-4">
          <ShieldAlert className="w-9 h-9" />
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-xs font-semibold text-red-700 mb-2">
          Truy cập bị từ chối · Quyền không hợp lệ
        </div>
        <h3 className="text-xl font-bold text-slate-900">
          Khu vực Dành riêng cho Quản trị viên & Thủ thư
        </h3>
        <p className="text-sm text-slate-600 mt-2 max-w-md">
          Tài khoản độc giả <strong>{user?.name || "Hiện tại"}</strong> ({user?.code || ""}) không thuộc danh sách nhân sự được cấp quyền vào Cổng điều hành Thư viện.
        </p>
        <p className="text-xs text-slate-400 mt-4">
          Đang tự động đưa bạn về Trang chủ Độc giả trong giây lát...
        </p>
      </div>
    );
  }

  if (authStatus === "authenticated" && user && ["ADMIN", "LIBRARIAN", "STAFF"].includes(user.role)) {
    return <>{children}</>;
  }

  return null;
};
