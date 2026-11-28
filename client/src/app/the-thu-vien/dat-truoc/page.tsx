"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Breadcrumb } from "@/components/ui";
import { PatronGuard } from "@/components/layout/PatronGuard";
import { PatronNavTabs } from "@/components/layout/PatronNavTabs";
import { QRCodeDisplay } from "@/components/ui/QRCodeDisplay";
import { getMyReservationsApi, cancelReservationApi, ReservationDto } from "@/services/libraryApi";
import {
  Clock,
  QrCode,
  XCircle,
  AlertCircle,
  CheckCircle2,
  Loader2,
  BookOpen,
  MapPin,
  X,
} from "lucide-react";

export default function ReservationsPage() {
  const [reservations, setReservations] = useState<ReservationDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [cancelModalItem, setCancelModalItem] = useState<ReservationDto | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [activeQrItem, setActiveQrItem] = useState<ReservationDto | null>(null);
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchReservations = async () => {
    try {
      setLoading(true);
      const res = await getMyReservationsApi();
      setReservations(res.data || []);
    } catch (err: any) {
      console.error("Lỗi khi tải phiếu đặt trước:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  const handleConfirmCancel = async () => {
    if (!cancelModalItem) return;
    try {
      setCancelling(true);
      await cancelReservationApi(cancelModalItem.id);
      setReservations((prev) =>
        prev.map((r) => (r.id === cancelModalItem.id ? { ...r, status: "CANCELLED" } : r))
      );
      setToastMessage({
        type: "success",
        text: `Đã hủy phiếu đặt giữ chỗ cuốn "${cancelModalItem.book?.title || ""}" thành công. Bản sao đã được giải phóng trên kệ.`,
      });
      setCancelModalItem(null);
    } catch (err: any) {
      setToastMessage({
        type: "error",
        text: err.message || "Không thể hủy phiếu đặt trước. Vui lòng thử lại.",
      });
    } finally {
      setCancelling(false);
      setTimeout(() => setToastMessage(null), 5000);
    }
  };

  const filteredReservations = reservations.filter((item) => {
    const bookTitle = item.book?.title || "";
    const author = item.book?.author || "";
    const matchSearch =
      bookTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      author.toLowerCase().includes(searchTerm.toLowerCase());

    const matchStatus =
      statusFilter === "all"
        ? true
        : statusFilter === "active"
        ? item.status === "PENDING" || item.status === "READY"
        : statusFilter === "cancelled"
        ? item.status === "CANCELLED" || item.status === "EXPIRED"
        : true;

    return matchSearch && matchStatus;
  });

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Header />

      <main className="w-full pt-32 flex-1 pb-space-xl">
        <PatronGuard pageTitle="Sách Đặt Trước & Hàng Đợi">
          {/* Banner */}
          <section className="bg-surface-container-low border-b border-outline-variant/30 py-space-xl px-space-md lg:px-margin">
            <div className="max-w-7xl mx-auto flex flex-col gap-space-md">
              <Breadcrumb
                items={[
                  { label: "Trang chủ", href: "/", icon: "home" },
                  { label: "Thẻ thư viện số", href: "/the-thu-vien" },
                  { label: "Sách đặt trước & Hàng đợi" },
                ]}
              />

              <div className="flex flex-col gap-space-xs">
                <h1 className="font-headline-lg text-headline-lg text-primary font-semibold tracking-tight">
                  Danh Sách Sách Đặt Trước & Giữ Chỗ (48h)
                </h1>
                <p className="font-body-md text-body-md text-on-surface-variant max-w-3xl">
                  Theo dõi trạng thái phiếu giữ chỗ 48 giờ, mở mã QR để thủ thư quét tại quầy nhận sách hoặc quản lý thứ tự hàng đợi khi sách hết bản sao.
                </p>
              </div>

              {/* Sub-Navigation Tabs */}
              <PatronNavTabs />
            </div>
          </section>

          {/* Toast Message */}
          {toastMessage && (
            <div className="max-w-7xl mx-auto px-space-md lg:px-margin mt-4">
              <div
                className={`p-3.5 rounded-xl border text-sm font-medium flex items-center justify-between shadow-sm animate-in fade-in ${
                  toastMessage.type === "success"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : "bg-red-50 border-red-200 text-red-800"
                }`}
              >
                <div className="flex items-center gap-2">
                  {toastMessage.type === "success" ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                  )}
                  <span>{toastMessage.text}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setToastMessage(null)}
                  className="text-slate-400 hover:text-slate-600 p-1"
                >
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </button>
              </div>
            </div>
          )}

          {/* Content */}
          <div className="max-w-7xl mx-auto px-space-md lg:px-margin mt-space-lg space-y-6">
            {/* Filter Bar */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="relative w-full sm:max-w-md">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">
                  search
                </span>
                <input
                  id="reservation-search-input"
                  name="reservationSearch"
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Tìm theo nhan đề hoặc mã phiếu (RES-...)..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStatusFilter("all")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    statusFilter === "all" ? "bg-primary text-white" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  Tất cả ({reservations.length})
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter("active")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    statusFilter === "active" ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  Đang giữ chỗ / Chờ
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter("cancelled")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    statusFilter === "cancelled" ? "bg-slate-700 text-white" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  Đã hủy / Hết hạn
                </button>
              </div>
            </div>

            {/* Reservations List */}
            {loading ? (
              <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 flex items-center justify-center gap-2 text-slate-500">
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
                <span>Đang tải danh sách phiếu đặt trước...</span>
              </div>
            ) : filteredReservations.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-12 text-center">
                <Clock className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                <h3 className="font-bold text-slate-800 text-base">Không có phiếu đặt trước nào</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                  Bạn có thể đặt mượn giữ chỗ tài liệu trong 48 giờ trực tiếp từ danh mục sách.
                </p>
                <Link
                  href="/danh-muc"
                  className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-secondary text-white text-xs font-semibold rounded-xl"
                >
                  <span>Tìm sách trong Danh mục</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredReservations.map((item) => {
                  const isActive = item.status === "PENDING" || item.status === "READY";
                  const isHold = item.type === "HOLD_PICKUP";
                  const formattedExpires = item.expiresAt
                    ? new Date(item.expiresAt).toLocaleString("vi-VN", {
                        hour: "2-digit",
                        minute: "2-digit",
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })
                    : null;

                  return (
                    <div
                      key={item.id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-slate-300 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-2 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-blue-50 text-blue-900 border border-blue-200">
                            {item.code}
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                              isActive
                                ? isHold
                                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                  : "bg-blue-50 text-blue-800 border border-blue-200"
                                : item.status === "COMPLETED"
                                ? "bg-slate-100 text-slate-800"
                                : "bg-slate-100 text-slate-500 line-through"
                            }`}
                          >
                            {isActive
                              ? isHold
                                ? "Sẵn sàng nhận (Giữ chỗ 48h)"
                                : "Đang chờ trong hàng đợi"
                              : item.status === "CANCELLED"
                              ? "Đã hủy"
                              : item.status === "COMPLETED"
                              ? "Đã nhận sách"
                              : "Đã hết hạn"}
                          </span>
                        </div>

                        <h3 className="font-bold text-slate-900 text-base line-clamp-1">
                          {item.book?.title || "Tài liệu thư viện"}
                        </h3>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                          <span>Tác giả: {item.book?.author}</span>
                          {item.copy && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-slate-400" />
                              <span>{item.copy.shelfLocation || "Khu kệ chuyên ngành"}</span>
                            </span>
                          )}
                          {formattedExpires && isActive && (
                            <span className="flex items-center gap-1 font-semibold text-amber-700">
                              <Clock className="w-3.5 h-3.5 text-amber-600" />
                              <span>Hạn nhận 48h: {formattedExpires}</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                        {isActive && isHold && (
                          <button
                            type="button"
                            onClick={() => setActiveQrItem(item)}
                            className="px-3.5 py-2 bg-primary hover:bg-primary/90 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs"
                          >
                            <QrCode className="w-4 h-4" />
                            <span>Mã QR Nhận Sách</span>
                          </button>
                        )}

                        {isActive && (
                          <button
                            type="button"
                            onClick={() => setCancelModalItem(item)}
                            className="px-3 py-2 bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-700 border border-slate-200 hover:border-red-200 rounded-xl text-xs font-semibold flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Hủy đặt</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </PatronGuard>
      </main>

      <Footer />

      {/* Modal QR Code Chi Tiết */}
      {activeQrItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl border border-slate-200 p-6 text-center space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base">Mã Phiếu Nhận Sách</h3>
              <button
                type="button"
                onClick={() => setActiveQrItem(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <QRCodeDisplay
              value={activeQrItem.code}
              size={180}
              label="Đưa mã QR này cho thủ thư tại quầy nhận tài liệu"
            />

            <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-700 text-left space-y-1">
              <p className="font-bold text-slate-900 line-clamp-1">{activeQrItem.book?.title}</p>
              <p className="text-slate-500">Mã phiếu: <strong className="font-mono text-slate-800">{activeQrItem.code}</strong></p>
              {activeQrItem.expiresAt && (
                <p className="text-amber-700 font-semibold">
                  Hạn chót: {new Date(activeQrItem.expiresAt).toLocaleString("vi-VN")}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setActiveQrItem(null)}
              className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl"
            >
              Đóng
            </button>
          </div>
        </div>
      )}

      {/* Modal Xác Nhận Hủy */}
      {cancelModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 p-6 space-y-4">
            <h3 className="font-bold text-slate-900 text-lg">Xác nhận Hủy Đặt Trước?</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Bạn có chắc chắn muốn hủy phiếu đặt giữ chỗ cho ấn phẩm:
              <br />
              <strong className="text-slate-900 block mt-1">{cancelModalItem.book?.title}</strong>
              <br />
              Bản sao đã khóa trên kệ sẽ được giải phóng ngay lập tức cho các bạn đọc khác.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCancelModalItem(null)}
                className="px-4 py-2 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl"
              >
                Giữ lại
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={handleConfirmCancel}
                className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl flex items-center gap-1.5 disabled:opacity-50"
              >
                {cancelling && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Xác nhận Hủy</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
