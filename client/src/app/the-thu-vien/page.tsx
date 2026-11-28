"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Breadcrumb, Badge } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { PatronGuard } from "@/components/layout/PatronGuard";
import { PatronNavTabs } from "@/components/layout/PatronNavTabs";
import { QRCodeDisplay } from "@/components/ui/QRCodeDisplay";
import { getMyLoansApi, renewLoanApi, LoanDto } from "@/services/libraryApi";
import {
  BookOpen,
  Calendar,
  Clock,
  RotateCw,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Barcode,
  QrCode,
  MapPin,
  X,
} from "lucide-react";

export default function DigitalPatronPage() {
  const { user } = useAuth();
  const [loans, setLoans] = useState<LoanDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [renewingId, setRenewingId] = useState<string | null>(null);
  const [renewMsg, setRenewMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [showIdQrModal, setShowIdQrModal] = useState(false);

  const fetchActiveLoans = async () => {
    try {
      setLoading(true);
      const res = await getMyLoansApi("ACTIVE");
      setLoans(res.data || []);
    } catch (err: any) {
      console.error("Lỗi khi tải danh sách sách đang mượn:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveLoans();
  }, []);

  const handleRenew = async (loanId: string) => {
    try {
      setRenewingId(loanId);
      const res = await renewLoanApi(loanId);
      if (res && res.data) {
        setLoans((prev) =>
          prev.map((item) => (item.id === loanId ? res.data : item))
        );
        const formattedNewDue = new Date(res.data.dueDate).toLocaleDateString("vi-VN");
        setRenewMsg({
          type: "success",
          text: `Gia hạn thành công! Hạn trả mới của bạn là ${formattedNewDue}.`,
        });
      }
    } catch (err: any) {
      setRenewMsg({
        type: "error",
        text: err.message || "Gia hạn không thành công. Vui lòng liên hệ thủ thư tại quầy.",
      });
    } finally {
      setRenewingId(null);
      setTimeout(() => setRenewMsg(null), 5000);
    }
  };

  const patronName = user?.name || "Bạn đọc";
  const patronCode = user?.code || "UL-STUDENT";

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Header />

      <main className="w-full pt-32 flex-1 pb-space-xl">
        <PatronGuard pageTitle="Thẻ Thư viện Số & Quản lý Bạn đọc">
          {/* Banner */}
          <section className="bg-surface-container-low border-b border-outline-variant/30 py-space-xl px-space-md lg:px-margin">
            <div className="max-w-7xl mx-auto flex flex-col gap-space-md">
              <Breadcrumb
                items={[
                  { label: "Trang chủ", href: "/", icon: "home" },
                  { label: "Thẻ Thư viện Số & Quản lý Bạn đọc" },
                ]}
              />

              <div className="flex flex-col gap-space-xs">
                <h1 className="font-headline-lg text-headline-lg text-primary font-bold tracking-tight">
                  Cổng Độc Giả & Thẻ Thư Viện Số Định Danh
                </h1>
                <p className="font-body-md text-body-md text-on-surface-variant max-w-3xl">
                  Quản lý thẻ thư viện Barcode/QR thông minh, gia hạn sách trực tuyến và theo dõi lịch sử mượn trả tài liệu cá nhân.
                </p>
              </div>

              {/* Sub-Navigation Tabs */}
              <PatronNavTabs />
            </div>
          </section>

          {/* Patron Content */}
          <section className="max-w-7xl mx-auto py-space-xl px-space-md lg:px-margin grid grid-cols-1 lg:grid-cols-3 gap-space-lg">
            {/* Digital Card Preview */}
            <div className="lg:col-span-1 space-y-space-md">
              <div className="bg-gradient-to-br from-primary via-primary-container to-secondary text-white rounded-2xl p-space-lg shadow-xl relative overflow-hidden border border-white/20">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center font-bold text-sm">
                      UL
                    </div>
                    <span className="font-bold tracking-wider text-sm">UniLibrary Digital ID</span>
                  </div>
                  <Badge variant="success" size="sm" dot>
                    ACTIVE
                  </Badge>
                </div>

                <div className="mt-6 space-y-1">
                  <p className="text-xs text-blue-200 uppercase tracking-widest font-mono">Độc giả / Student</p>
                  <h2 className="text-xl font-bold tracking-tight">{patronName}</h2>
                  <p className="text-sm font-mono text-blue-100">MSSV: {patronCode}</p>
                  <p className="text-xs text-blue-200">Đơn vị: ĐHQG TP.HCM • Khoa CNTT</p>
                </div>

                {/* QR Code trigger & preview */}
                <div className="mt-6 pt-4 border-t border-white/20 flex flex-col items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowIdQrModal(true)}
                    className="w-full py-2 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <QrCode className="w-4 h-4 text-white" />
                    <span>Mở Mã QR Thẻ Để Quét Tại Quầy</span>
                  </button>
                  <span className="text-[10px] font-mono tracking-widest text-blue-200">*{patronCode}*</span>
                </div>
              </div>

              {/* Quick Summary Stats */}
              <div className="bg-surface-container-lowest rounded-2xl p-space-md border border-outline-variant/40 shadow-sm space-y-3">
                <h3 className="font-title-md text-title-md text-primary font-bold flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-secondary text-[20px]">analytics</span>
                  <span>Hạn mức & Tình trạng</span>
                </h3>
                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="p-3 bg-surface-container-low rounded-xl border border-outline-variant/20">
                    <span className="text-2xl font-bold text-primary">{loans.length}</span>
                    <p className="text-xs text-on-surface-variant font-medium mt-0.5">Sách đang mượn</p>
                  </div>
                  <div className="p-3 bg-surface-container-low rounded-xl border border-outline-variant/20">
                    <span className="text-2xl font-bold text-secondary">5</span>
                    <p className="text-xs text-on-surface-variant font-medium mt-0.5">Hạn mức tối đa</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Active Loans Table */}
            <div className="lg:col-span-2 space-y-space-md">
              {renewMsg && (
                <div
                  className={`p-3.5 rounded-xl border text-sm font-medium flex items-center justify-between shadow-sm animate-in fade-in ${
                    renewMsg.type === "success"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                      : "bg-red-50 border-red-200 text-red-800"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {renewMsg.type === "success" ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                    )}
                    <span>{renewMsg.text}</span>
                  </div>
                  <button onClick={() => setRenewMsg(null)} className="text-slate-400 hover:text-slate-600 p-1">
                    <span className="material-symbols-outlined text-[16px]">close</span>
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between">
                <h2 className="font-headline-md text-headline-md text-primary font-bold">
                  Danh Sách Sách Đang Mượn ({loans.length})
                </h2>
                <span className="text-xs text-on-surface-variant font-mono">Gia hạn trực tuyến (+7 ngày)</span>
              </div>

              {loading ? (
                <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 flex items-center justify-center gap-2 text-slate-500">
                  <Loader2 className="w-5 h-5 animate-spin text-primary" />
                  <span>Đang tải danh sách sách đang mượn...</span>
                </div>
              ) : loans.length === 0 ? (
                <div className="bg-surface-container-lowest rounded-2xl border border-dashed border-outline-variant/50 p-space-xl text-center">
                  <BookOpen className="w-12 h-12 text-on-surface-variant/40 mx-auto mb-2" />
                  <h3 className="font-title-md text-title-md text-primary font-bold">
                    Hiện tại bạn không mượn ấn phẩm nào
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 max-w-md mx-auto">
                    Khám phá kho học liệu phong phú và đặt mượn giữ chỗ các tài liệu học tập ngay tại danh mục.
                  </p>
                  <Link
                    href="/danh-muc"
                    className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-secondary text-on-secondary rounded-xl font-title-sm text-title-sm shadow-sm"
                  >
                    <span className="material-symbols-outlined text-[18px]">search</span>
                    <span>Khám phá danh mục sách</span>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {loans.map((loan) => {
                    const book = loan.copy?.book;
                    const isOverdue = new Date() > new Date(loan.dueDate);
                    const formattedDue = new Date(loan.dueDate).toLocaleDateString("vi-VN");
                    const formattedBorrow = new Date(loan.borrowedAt).toLocaleDateString("vi-VN");
                    const canRenew = loan.renewCount < 2 && !isOverdue;
                    const isRenewing = renewingId === loan.id;

                    return (
                      <div
                        key={loan.id}
                        className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:border-slate-300 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                              {loan.code}
                            </span>
                            <span
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                                isOverdue
                                  ? "bg-red-50 text-red-700 border border-red-200"
                                  : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              }`}
                            >
                              {isOverdue ? "Quá hạn trả" : "Đang mượn"}
                            </span>
                          </div>

                          <h3 className="font-bold text-slate-900 text-base line-clamp-1">
                            {book?.title || "Tài liệu thư viện"}
                          </h3>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                            <span className="flex items-center gap-1">
                              <Barcode className="w-3.5 h-3.5 text-slate-400" />
                              <strong className="font-mono text-slate-700">{loan.copy?.barcode}</strong>
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                              <span>Mượn: {formattedBorrow}</span>
                            </span>
                            <span className="flex items-center gap-1 font-semibold text-slate-800">
                              <Clock className="w-3.5 h-3.5 text-amber-600" />
                              <span>Hạn trả: {formattedDue}</span>
                            </span>
                            <span className="text-slate-400">
                              (Đã gia hạn: {loan.renewCount}/2 lần)
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                          <button
                            type="button"
                            disabled={!canRenew || isRenewing}
                            onClick={() => handleRenew(loan.id)}
                            title={
                              isOverdue
                                ? "Sách đã quá hạn, không thể gia hạn online"
                                : loan.renewCount >= 2
                                ? "Đã đạt giới hạn tối đa 2 lần gia hạn"
                                : "Gia hạn thêm 7 ngày"
                            }
                            className={`w-full sm:w-auto px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                              canRenew
                                ? "bg-primary text-white hover:bg-primary/90 shadow-xs"
                                : "bg-slate-100 text-slate-400 cursor-not-allowed"
                            }`}
                          >
                            {isRenewing ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <RotateCw className="w-3.5 h-3.5" />
                            )}
                            <span>{canRenew ? "Gia hạn (+7 ngày)" : "Hết lượt gia hạn"}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </PatronGuard>
      </main>

      <Footer />

      {/* Modal Mã QR Thẻ Sinh Viên */}
      {showIdQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl border border-slate-200 p-6 text-center space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base">Mã Thẻ Sinh Viên Số</h3>
              <button
                type="button"
                onClick={() => setShowIdQrModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <QRCodeDisplay
              value={patronCode}
              size={180}
              label="Xuất trình mã QR tại quầy lưu thông để mượn hoặc nhận tài liệu"
            />

            <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-600">
              <p className="font-semibold text-slate-900">{patronName}</p>
              <p className="font-mono text-slate-500 mt-0.5">MSSV: {patronCode}</p>
            </div>

            <button
              type="button"
              onClick={() => setShowIdQrModal(false)}
              className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl"
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
