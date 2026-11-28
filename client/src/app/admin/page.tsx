"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  getAdminStatsApi,
  getAdminReservationsApi,
  getAdminLoansApi,
  AdminStatsDto,
} from "@/services/libraryApi";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Receipt,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  Search,
  ScanLine,
  BookmarkCheck,
  ShieldCheck,
  Building2,
  ExternalLink,
} from "lucide-react";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<AdminStatsDto | null>(null);
  const [reservations, setReservations] = useState<any[]>([]);
  const [overdueLoans, setOverdueLoans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [quickScanInput, setQuickScanInput] = useState("");

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, resRes, loansRes] = await Promise.all([
        getAdminStatsApi(),
        getAdminReservationsApi(),
        getAdminLoansApi({ overdue: true }),
      ]);

      if (statsRes?.data) setStats(statsRes.data);
      if (resRes?.data) setReservations(resRes.data);
      if (loansRes?.data) setOverdueLoans(loansRes.data);
    } catch (err) {
      console.error("Lỗi khi tải dữ liệu Admin Dashboard:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const handleQuickScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickScanInput.trim()) return;
    router.push(`/admin/luu-thong?q=${encodeURIComponent(quickScanInput.trim())}`);
  };

  // Lọc phiếu giữ chỗ 48h (READY / PENDING)
  const pendingHoldReservations = reservations.filter((r) =>
    ["READY", "PENDING"].includes(r.status)
  );

  return (
    <div className="space-y-6">
      {/* Top Banner / Welcome header */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-[#0051d5]/10 text-[#0051d5]">
              <Building2 className="w-5 h-5" />
            </span>
            <span className="text-xs font-bold text-[#0051d5] tracking-wide uppercase">
              Bảng Điều Hành Trung Tâm Thư Viện Đại Học
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#022448] mt-1.5 tracking-tight font-headline-display">
            Tổng quan Hoạt động Lưu thông & Kho Sách
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Giám sát thời gian thực số lượng tài liệu trên kệ, phiếu giữ chỗ 48h và đối soát công nợ.
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span>{refreshing ? "Đang đồng bộ..." : "Đồng bộ dữ liệu"}</span>
          </button>

          <Link
            href="/admin/luu-thong"
            className="flex-1 md:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#0051d5] hover:bg-[#022448] text-white shadow-xs transition-colors"
          >
            <ScanLine className="w-4 h-4" />
            <span>Vào Quầy Lưu thông</span>
          </Link>
        </div>
      </div>

      {/* 4 KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Tổng đầu sách */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs relative overflow-hidden group hover:border-[#0051d5]/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Tổng Đầu Sách
            </span>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0051d5] flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            {loading ? (
              <div className="h-8 w-20 bg-slate-200 rounded animate-pulse" />
            ) : (
              <div className="text-2xl sm:text-3xl font-black text-[#022448] tracking-tight">
                {stats?.totalBooks ?? 0}
              </div>
            )}
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
              <span>{stats?.totalCopies ?? 0} bản sao lưu kho</span>
            </p>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-slate-500">Danh mục OPAC</span>
            <Link
              href="/admin/sach"
              className="font-semibold text-[#0051d5] hover:underline inline-flex items-center gap-0.5"
            >
              <span>Xem kho</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Card 2: Bản sao khả dụng */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs relative overflow-hidden group hover:border-emerald-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Bản Sao Khả Dụng
            </span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            {loading ? (
              <div className="h-8 w-20 bg-slate-200 rounded animate-pulse" />
            ) : (
              <div className="text-2xl sm:text-3xl font-black text-emerald-700 tracking-tight">
                {stats?.availableCopies ?? 0}
              </div>
            )}
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
              <span>
                {stats?.borrowedCopies ?? 0} đang mượn lưu hành · {stats?.reservedCopies ?? 0} giữ chỗ
              </span>
            </p>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-slate-500">Tỷ lệ sẵn sàng</span>
            <span className="font-semibold text-emerald-700">
              {stats?.totalCopies
                ? `${Math.round(((stats.availableCopies || 0) / stats.totalCopies) * 100)}%`
                : "100%"}
            </span>
          </div>
        </div>

        {/* Card 3: Phiếu giữ chỗ 48h */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs relative overflow-hidden group hover:border-amber-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Phiếu Giữ Chỗ 48h
            </span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            {loading ? (
              <div className="h-8 w-20 bg-slate-200 rounded animate-pulse" />
            ) : (
              <div className="text-2xl sm:text-3xl font-black text-amber-700 tracking-tight">
                {stats?.pendingReservations ?? 0}
              </div>
            )}
            <p className="text-xs text-slate-500 mt-1">
              <span>Chờ độc giả tới quét nhận tại quầy</span>
            </p>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-slate-500">Thời hạn giữ chỗ</span>
            <span className="font-semibold text-amber-700">Tối đa 48 giờ</span>
          </div>
        </div>

        {/* Card 4: Phí phạt chưa thu */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs relative overflow-hidden group hover:border-red-500/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Phí Phạt Chưa Thu
            </span>
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <Receipt className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            {loading ? (
              <div className="h-8 w-24 bg-slate-200 rounded animate-pulse" />
            ) : (
              <div
                className={`text-2xl sm:text-3xl font-black tracking-tight ${
                  (stats?.totalUnpaidFines || 0) > 0 ? "text-red-700" : "text-[#022448]"
                }`}
              >
                {(stats?.totalUnpaidFines || 0).toLocaleString("vi-VN")} đ
              </div>
            )}
            <p className="text-xs text-slate-500 mt-1">
              <span>{stats?.overdueLoansCount ?? 0} lượt mượn quá hạn trả</span>
            </p>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-slate-500">Đối soát tài chính</span>
            <Link
              href="/admin/phi-phat"
              className="font-semibold text-[#0051d5] hover:underline inline-flex items-center gap-0.5"
            >
              <span>Chi tiết</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* 2-Column Main Section (60% / 40%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (60% ~ 7 cols): Phiếu Giữ Chỗ 48h Sắp Hết Hạn */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-[#022448] text-base">
                    Phiếu Giữ Chỗ 48h Sắp Hết Hạn
                  </h3>
                  <p className="text-xs text-slate-500">
                    Sách đã được khóa vị trí trên kệ chờ bạn đọc đến nhận tại quầy lưu thông
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                {pendingHoldReservations.length} phiếu chờ
              </span>
            </div>

            {/* List / Table */}
            <div className="mt-4">
              {loading ? (
                <div className="space-y-3 py-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-16 bg-slate-100 rounded-xl animate-pulse" />
                  ))}
                </div>
              ) : pendingHoldReservations.length === 0 ? (
                <div className="py-12 text-center">
                  <BookmarkCheck className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                  <p className="font-semibold text-slate-700 text-sm">
                    Hiện không có phiếu giữ chỗ nào đang chờ nhận
                  </p>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                    Khi sinh viên thao tác &ldquo;Đặt mượn 48h&rdquo; trên OPAC, phiếu hẹn và vị trí kệ sẽ hiển thị tại đây.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {pendingHoldReservations.map((item) => {
                    const formattedExpires = item.expiresAt
                      ? new Date(item.expiresAt).toLocaleTimeString("vi-VN", {
                          hour: "2-digit",
                          minute: "2-digit",
                          day: "2-digit",
                          month: "2-digit",
                        })
                      : "48 giờ";

                    return (
                      <div
                        key={item.id}
                        className="py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:bg-slate-50/80 px-2 rounded-xl transition-colors"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#0051d5] px-2 py-0.5 rounded bg-blue-50 border border-blue-200">
                              {item.code}
                            </span>
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                              Giữ chỗ 48h
                            </span>
                            <span className="text-xs text-slate-400">·</span>
                            <span className="text-xs text-slate-600 font-medium">
                              Hạn nhận: <strong>{formattedExpires}</strong>
                            </span>
                          </div>

                          <h4 className="font-bold text-slate-900 text-sm truncate">
                            {item.book?.title || "Tài liệu thư viện"}
                          </h4>

                          <div className="flex flex-wrap items-center gap-x-3 text-xs text-slate-500">
                            <span>
                              Độc giả: <strong className="text-slate-800">{item.user?.name}</strong> (
                              {item.user?.code})
                            </span>
                            {item.copy?.shelfLocation && (
                              <span>
                                Vị trí: <strong className="text-amber-700">{item.copy.shelfLocation}</strong>
                              </span>
                            )}
                          </div>
                        </div>

                        <Link
                          href={`/admin/luu-thong?reservationCode=${encodeURIComponent(item.code)}`}
                          className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#0051d5] hover:bg-[#022448] text-white transition-colors cursor-pointer shadow-2xs"
                        >
                          <span>Xử lý tại Quầy</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Quy chế: Giữ sách tối đa 48h kể từ thời điểm gửi phiếu</span>
            <Link
              href="/admin/luu-thong"
              className="text-[#0051d5] hover:underline font-semibold"
            >
              Mở toàn bộ danh sách →
            </Link>
          </div>
        </div>

        {/* Right Column (40% ~ 5 cols): Cảnh Báo Quá Hạn & Quét Nhanh */}
        <div className="lg:col-span-5 space-y-4">
          {/* Box 1: Quick Barcode / Patron Scan */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
            <h3 className="font-bold text-[#022448] text-sm flex items-center gap-2">
              <ScanLine className="w-4 h-4 text-[#0051d5]" />
              <span>Tra cứu & Quét Barcode Nhanh</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Nhập mã vạch sách (Barcode) hoặc mã bạn đọc (MSSV) để chuyển sang màn hình lưu thông
            </p>

            <form onSubmit={handleQuickScanSubmit} className="mt-3 flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  id="quickScanInput"
                  name="quickScanInput"
                  placeholder="Ví dụ: UL-BK-01 hoặc 250602..."
                  value={quickScanInput}
                  onChange={(e) => setQuickScanInput(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0051d5] focus:border-transparent transition-all"
                />
              </div>
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#022448] hover:bg-[#0051d5] text-white transition-colors cursor-pointer shrink-0"
              >
                Tra cứu
              </button>
            </form>
          </div>

          {/* Box 2: Cảnh báo Quá hạn trả */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <AlertTriangle
                  className={`w-4 h-4 ${
                    overdueLoans.length > 0 ? "text-red-600" : "text-emerald-600"
                  }`}
                />
                <h3 className="font-bold text-slate-900 text-sm">
                  Cảnh Báo Quá Hạn Trả
                </h3>
              </div>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                  overdueLoans.length > 0
                    ? "bg-red-50 text-red-700 border border-red-200"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                }`}
              >
                {overdueLoans.length > 0 ? `${overdueLoans.length} vi phạm` : "An toàn"}
              </span>
            </div>

            <div className="mt-3">
              {loading ? (
                <div className="h-20 bg-slate-100 rounded-xl animate-pulse" />
              ) : overdueLoans.length === 0 ? (
                <div className="py-6 text-center">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-1.5" />
                  <p className="text-xs font-semibold text-slate-700">
                    Không có tài liệu nào bị quá hạn trả
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Tất cả các lượt mượn lưu hành hiện tại đều trong thời hạn quy định.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {overdueLoans.slice(0, 4).map((loan) => (
                    <div
                      key={loan.id}
                      className="p-2.5 rounded-xl bg-red-50/60 border border-red-100 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-red-800">
                          {loan.copy?.barcode || loan.code}
                        </span>
                        <span className="text-[10px] font-semibold text-red-700">
                          Quá hạn trả
                        </span>
                      </div>
                      <p className="font-bold text-slate-900 truncate">
                        {loan.copy?.book?.title || "Tài liệu"}
                      </p>
                      <p className="text-slate-500 text-[11px]">
                        Người mượn: <strong>{loan.user?.name}</strong> ({loan.user?.code})
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Box 3: Phím tắt thao tác nhanh */}
          <div className="bg-slate-50 rounded-2xl border border-slate-200/70 p-4">
            <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2.5">
              Phím Tắt Tác Vụ Quản Trị
            </h4>
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/admin/luu-thong"
                className="p-2.5 rounded-xl bg-white border border-slate-200/80 hover:border-[#0051d5] text-xs font-semibold text-slate-800 hover:text-[#0051d5] transition-all flex items-center justify-between shadow-2xs"
              >
                <span>Quầy Lưu Thông</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
              <Link
                href="/admin/sach"
                className="p-2.5 rounded-xl bg-white border border-slate-200/80 hover:border-[#0051d5] text-xs font-semibold text-slate-800 hover:text-[#0051d5] transition-all flex items-center justify-between shadow-2xs"
              >
                <span>Kho Sách</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
              <Link
                href="/admin/phi-phat"
                className="p-2.5 rounded-xl bg-white border border-slate-200/80 hover:border-[#0051d5] text-xs font-semibold text-slate-800 hover:text-[#0051d5] transition-all flex items-center justify-between shadow-2xs"
              >
                <span>Phí Phạt</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
              <Link
                href="/"
                className="p-2.5 rounded-xl bg-white border border-slate-200/80 hover:border-emerald-600 text-xs font-semibold text-slate-800 hover:text-emerald-700 transition-all flex items-center justify-between shadow-2xs"
              >
                <span>Cổng Độc Giả</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
