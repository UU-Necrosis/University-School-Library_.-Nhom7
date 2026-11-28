"use client";

import React from "react";
import Link from "next/link";
import { BookMarked, ArrowLeft } from "lucide-react";

export default function AdminSachPlaceholderPage() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-8 shadow-xs text-center max-w-2xl mx-auto my-12">
      <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
        <BookMarked className="w-7 h-7" />
      </div>
      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
        Phân Hệ Sắp Triển Khai · Task 4D
      </span>
      <h2 className="text-xl font-bold text-[#022448] mt-3">
        Quản Lý Kho Sách, Biên Mục & Bản Sao Vật Lý
      </h2>
      <p className="text-sm text-slate-500 mt-2">
        Trang này sẽ được hiện thực đầy đủ tại <strong>Task 4D</strong> với tính năng thêm mới đầu sách, biên mục DDC, quản lý dải mã vạch Barcode và tình trạng bản sao.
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
