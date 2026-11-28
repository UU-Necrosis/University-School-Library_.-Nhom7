"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeftRight, ArrowLeft } from "lucide-react";

export default function AdminLuuThongPlaceholderPage() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-8 shadow-xs text-center max-w-2xl mx-auto my-12">
      <div className="w-14 h-14 rounded-2xl bg-[#0051d5]/10 text-[#0051d5] flex items-center justify-center mx-auto mb-4">
        <ArrowLeftRight className="w-7 h-7" />
      </div>
      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-[#0051d5] border border-blue-200">
        Phân Hệ Sắp Triển Khai · Task 4C
      </span>
      <h2 className="text-xl font-bold text-[#022448] mt-3">
        Quầy Lưu Thông (Mượn / Trả & Xác Nhận Giữ Chỗ)
      </h2>
      <p className="text-sm text-slate-500 mt-2">
        Trang này sẽ được hiện thực đầy đủ tại <strong>Task 4C</strong> với tính năng quét Barcode, kiểm tra hạn mức bạn đọc và hoàn tất phiếu mượn/trả.
      </p>
      <div className="mt-6">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#022448] hover:bg-[#0051d5] text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại Dashboard Tổng quan</span>
        </Link>
      </div>
    </div>
  );
}
