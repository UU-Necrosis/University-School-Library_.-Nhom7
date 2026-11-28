"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Breadcrumb } from "@/components/ui";
import { PatronGuard } from "@/components/layout/PatronGuard";
import { PatronNavTabs } from "@/components/layout/PatronNavTabs";
import { getMyFinesApi, FineDto } from "@/services/libraryApi";
import {
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Clock,
  Loader2,
  FileText,
  ShieldCheck,
} from "lucide-react";

export default function FinesPage() {
  const [fines, setFines] = useState<FineDto[]>([]);
  const [totalUnpaid, setTotalUnpaid] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchFines = async () => {
      try {
        setLoading(true);
        const res = await getMyFinesApi();
        if (res && res.data) {
          setFines(res.data.fines || []);
          setTotalUnpaid(res.data.totalUnpaid || 0);
        }
      } catch (err: any) {
        console.error("Lỗi khi tải thông tin phí phạt:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchFines();
  }, []);

  const filteredFines = fines.filter((fine) => {
    const reason = fine.reason.toLowerCase();
    const title = fine.loan?.copy?.book?.title?.toLowerCase() || "";
    return reason.includes(searchTerm.toLowerCase()) || title.includes(searchTerm.toLowerCase());
  });

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Header />

      <main className="w-full pt-32 flex-1 pb-space-xl">
        <PatronGuard pageTitle="Phí Phạt & Khoản Nợ">
          {/* Banner */}
          <section className="bg-surface-container-low border-b border-outline-variant/30 py-space-xl px-space-md lg:px-margin">
            <div className="max-w-7xl mx-auto flex flex-col gap-space-md">
              <Breadcrumb
                items={[
                  { label: "Trang chủ", href: "/", icon: "home" },
                  { label: "Thẻ thư viện số", href: "/the-thu-vien" },
                  { label: "Phí phạt & Khoản nợ lưu thông" },
                ]}
              />

              <div className="flex flex-col gap-space-xs">
                <h1 className="font-headline-lg text-headline-lg text-primary font-bold tracking-tight">
                  Tra Cứu & Quyết Toán Phí Phạt Thư Viện
                </h1>
                <p className="font-body-md text-body-md text-on-surface-variant max-w-3xl">
                  Theo dõi các khoản phí phát sinh do trễ hạn hoặc bồi hoàn tài liệu, công nợ thực tế đối soát từ cơ sở dữ liệu PostgreSQL.
                </p>
              </div>

              {/* Sub-Navigation Tabs */}
              <PatronNavTabs />
            </div>
          </section>

          {/* Content */}
          <div className="max-w-7xl mx-auto px-space-md lg:px-margin mt-space-lg space-y-6">
            {/* Balance Overview Card */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-6 bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl shadow-md border border-slate-700">
                <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold block">
                  Tổng công nợ chưa thanh toán
                </span>
                <div className="mt-2 text-3xl font-bold font-mono text-amber-400">
                  {totalUnpaid.toLocaleString("vi-VN")} VNĐ
                </div>
                <p className="mt-2 text-xs text-slate-300">
                  {totalUnpaid > 0
                    ? "Vui lòng thanh toán tại Quầy Lưu Thông để tiếp tục mượn sách"
                    : "Tài khoản của bạn hiện không có công nợ tồn đọng"}
                </p>
              </div>

              <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Quy định xử phạt</h4>
                  <p className="text-xs text-slate-500 mt-0.5">5.000 VNĐ / ngày trễ hạn theo quy chế thư viện ĐHQG.</p>
                </div>
              </div>

              <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <CreditCard className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Phương thức đóng phạt</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Thanh toán trực tiếp bằng tiền mặt hoặc chuyển khoản tại quầy.</p>
                </div>
              </div>
            </div>

            {/* Fines List */}
            {loading ? (
              <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 flex items-center justify-center gap-2 text-slate-500">
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
                <span>Đang tải dữ liệu công nợ...</span>
              </div>
            ) : fines.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-12 text-center">
                <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-2">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-slate-800 text-base">
                  Không có khoản phí phạt nào
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                  Bạn luôn trả sách đúng hạn và không có bất kỳ khoản nợ nào với thư viện. Xin cảm ơn tinh thần học thuật mẫu mực của bạn!
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-50 text-slate-500 border-b border-slate-200">
                        <th className="py-3 px-4 font-semibold">Tên tài liệu</th>
                        <th className="py-3 px-4 font-semibold">Lý do phạt</th>
                        <th className="py-3 px-4 font-semibold">Số tiền (VNĐ)</th>
                        <th className="py-3 px-4 font-semibold">Trạng thái</th>
                        <th className="py-3 px-4 font-semibold">Ngày tạo</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredFines.map((fine) => (
                        <tr key={fine.id} className="hover:bg-slate-50/60">
                          <td className="py-3 px-4 font-medium text-slate-900 max-w-xs truncate">
                            {fine.loan?.copy?.book?.title || "Khoản phạt lưu thông"}
                          </td>
                          <td className="py-3 px-4 text-slate-600">{fine.reason}</td>
                          <td className="py-3 px-4 font-mono font-bold text-slate-800">
                            {fine.amount.toLocaleString("vi-VN")} đ
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                                fine.status === "UNPAID"
                                  ? "bg-red-50 text-red-700 border border-red-200"
                                  : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              }`}
                            >
                              {fine.status === "UNPAID" ? "Chưa nộp" : "Đã thanh toán"}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-500">
                            {new Date(fine.createdAt).toLocaleDateString("vi-VN")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </PatronGuard>
      </main>

      <Footer />
    </div>
  );
}
