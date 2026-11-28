"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Breadcrumb } from "@/components/ui";
import { PatronGuard } from "@/components/layout/PatronGuard";
import { PatronNavTabs } from "@/components/layout/PatronNavTabs";
import { getMyLoansApi, LoanDto } from "@/services/libraryApi";
import { History, Calendar, Barcode, BookOpen, Loader2 } from "lucide-react";

export default function LoanHistoryPage() {
  const [history, setHistory] = useState<LoanDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const res = await getMyLoansApi("HISTORY");
        setHistory(res.data || []);
      } catch (err: any) {
        console.error("Lỗi khi tải lịch sử mượn trả:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const filteredHistory = history.filter((item) => {
    const title = item.copy?.book?.title || "";
    const barcode = item.copy?.barcode || "";
    const code = item.code || "";
    const matchSearch =
      title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      barcode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      code.toLowerCase().includes(searchTerm.toLowerCase());
    return matchSearch;
  });

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Header />

      <main className="w-full pt-32 flex-1 pb-space-xl">
        <PatronGuard pageTitle="Lịch Sử Mượn Trả">
          {/* Banner */}
          <section className="bg-surface-container-low border-b border-outline-variant/30 py-space-xl px-space-md lg:px-margin">
            <div className="max-w-7xl mx-auto flex flex-col gap-space-md">
              <Breadcrumb
                items={[
                  { label: "Trang chủ", href: "/", icon: "home" },
                  { label: "Thẻ thư viện số", href: "/the-thu-vien" },
                  { label: "Lịch sử mượn trả tài liệu" },
                ]}
              />

              <div className="flex flex-col gap-space-xs">
                <h1 className="font-headline-lg text-headline-lg text-primary font-bold tracking-tight">
                  Nhật Ký & Lịch Sử Mượn Trả Học Liệu
                </h1>
                <p className="font-body-md text-body-md text-on-surface-variant max-w-3xl">
                  Theo dõi toàn bộ lịch sử các ấn phẩm đã từng mượn, ngày hoàn trả thực tế và tình trạng đối soát lưu hành từ cơ sở dữ liệu thư viện.
                </p>
              </div>

              {/* Sub-Navigation Tabs */}
              <PatronNavTabs />
            </div>
          </section>

          {/* Content */}
          <div className="max-w-7xl mx-auto px-space-md lg:px-margin mt-space-lg space-y-6">
            {/* Search */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center gap-3">
              <span className="material-symbols-outlined text-slate-400 text-[20px]">search</span>
              <input
                id="history-search-input"
                name="historySearch"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Tìm kiếm trong lịch sử theo nhan đề, mã phiếu hoặc mã vạch..."
                className="w-full text-sm outline-none bg-transparent"
              />
            </div>

            {loading ? (
              <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 flex items-center justify-center gap-2 text-slate-500">
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
                <span>Đang tải nhật ký mượn trả từ hệ thống...</span>
              </div>
            ) : filteredHistory.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-12 text-center">
                <History className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                <h3 className="font-bold text-slate-800 text-base">Chưa có lịch sử mượn trả</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                  Bạn chưa có lượt mượn trả nào hoàn tất trong quá khứ. Các ấn phẩm khi được trả tại quầy sẽ tự động hiển thị tại đây.
                </p>
                <Link
                  href="/danh-muc"
                  className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-secondary text-white text-xs font-semibold rounded-xl"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Khám phá sách trong thư viện</span>
                </Link>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-50 text-slate-500 border-b border-slate-200">
                        <th className="py-3 px-4 font-semibold">Mã phiếu</th>
                        <th className="py-3 px-4 font-semibold">Tên tài liệu</th>
                        <th className="py-3 px-4 font-semibold">Mã Barcode</th>
                        <th className="py-3 px-4 font-semibold">Ngày mượn</th>
                        <th className="py-3 px-4 font-semibold">Hạn trả</th>
                        <th className="py-3 px-4 font-semibold">Ngày trả</th>
                        <th className="py-3 px-4 font-semibold">Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredHistory.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-50/60">
                          <td className="py-3 px-4 font-mono font-semibold text-slate-700">{item.code}</td>
                          <td className="py-3 px-4 font-medium text-slate-900 max-w-xs truncate">
                            {item.copy?.book?.title || "Tài liệu học thuật"}
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-600">{item.copy?.barcode}</td>
                          <td className="py-3 px-4 text-slate-600">
                            {new Date(item.borrowedAt).toLocaleDateString("vi-VN")}
                          </td>
                          <td className="py-3 px-4 text-slate-600">
                            {new Date(item.dueDate).toLocaleDateString("vi-VN")}
                          </td>
                          <td className="py-3 px-4 text-slate-600">
                            {item.returnedAt ? new Date(item.returnedAt).toLocaleDateString("vi-VN") : "—"}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                item.status === "RETURNED"
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                  : "bg-red-50 text-red-700 border border-red-200"
                              }`}
                            >
                              {item.status === "RETURNED" ? "Đã trả" : "Quá hạn"}
                            </span>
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
