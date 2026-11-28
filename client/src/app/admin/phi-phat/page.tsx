"use client";

import React from "react";
import Link from "next/link";
import { ReceiptText, ArrowLeft } from "lucide-react";

export default function AdminPhiPhatPlaceholderPage() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-8 shadow-xs text-center max-w-2xl mx-auto my-12">
      <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4">
        <ReceiptText className="w-7 h-7" />
      </div>
      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
        Phân Hệ Sắp Triển Khai · Task 4E
      </span>
      <h2 className="text-xl font-bold text-[#022448] mt-3">
        Quản Lý & Thu Phí Phạt Thư Viện
      </h2>
      <p className="text-sm text-slate-500 mt-2">
        Trang này sẽ được hiện thực đầy đủ tại <strong>Task 4E</strong> với tính năng đối soát công nợ, lập phiếu phạt tài liệu hư hỏng/mất và xác nhận thu tiền mặt/VNPAY.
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
