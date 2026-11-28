"use client";

import React, { useState, useEffect, useRef, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  getAdminReservationsApi,
  getAdminLoansApi,
  adminCheckoutApi,
  adminReturnApi,
} from "@/services/libraryApi";
import {
  ArrowLeftRight,
  ScanLine,
  Search,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Receipt,
  User,
  BookOpen,
  Barcode,
  Calendar,
  Building,
  RefreshCw,
  Loader2,
  Sparkles,
  ExternalLink,
  Info,
  Check,
} from "lucide-react";

function CirculationDeskContent() {
  const searchParams = useSearchParams();
  const initialReservationCode = searchParams.get("reservationCode") || "";
  const initialQuery = searchParams.get("q") || "";

  // Active tab: 'checkout' (giao sách) hoặc 'checkin' (nhận trả)
  const [activeTab, setActiveTab] = useState<"checkout" | "checkin">(
    initialQuery ? "checkin" : "checkout"
  );

  // Dữ liệu danh sách
  const [reservations, setReservations] = useState<any[]>([]);
  const [loans, setLoans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Tab 1: Checkout Form State
  const [checkoutCodeInput, setCheckoutCodeInput] = useState(initialReservationCode);
  const [selectedReservation, setSelectedReservation] = useState<any | null>(null);
  const [checkoutSuccess, setCheckoutSuccess] = useState<any | null>(null);

  // Tab 2: Check-in / Return Form State
  const [returnCodeInput, setReturnCodeInput] = useState(initialQuery);
  const [selectedLoan, setSelectedLoan] = useState<any | null>(null);
  const [returnSuccess, setReturnSuccess] = useState<any | null>(null);

  // Feedback Toasts
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Session activity counter
  const [sessionStats, setSessionStats] = useState({
    checkouts: 0,
    returns: 0,
    finesCollected: 0,
  });

  const checkoutInputRef = useRef<HTMLInputElement>(null);
  const returnInputRef = useRef<HTMLInputElement>(null);

  // Fetch dữ liệu phiếu giữ chỗ và sách đang mượn
  const fetchData = useCallback(async () => {
    try {
      const [resRes, loansRes] = await Promise.all([
        getAdminReservationsApi(),
        getAdminLoansApi(),
      ]);

      if (resRes?.data) setReservations(resRes.data);
      if (loansRes?.data) setLoans(loansRes.data);
    } catch (err: any) {
      console.error("Lỗi khi tải dữ liệu lưu thông:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Tự động chọn phiếu nếu có mã từ query param
  useEffect(() => {
    if (initialReservationCode && reservations.length > 0) {
      const found = reservations.find(
        (r) => r.code.toLowerCase() === initialReservationCode.toLowerCase()
      );
      if (found) {
        setSelectedReservation(found);
        setActiveTab("checkout");
      }
    }
  }, [initialReservationCode, reservations]);

  // Tự động tìm kiếm nếu có query param q
  useEffect(() => {
    if (initialQuery && loans.length > 0) {
      const q = initialQuery.toLowerCase();
      const found = loans.find(
        (l) =>
          l.code.toLowerCase() === q ||
          l.copy?.barcode?.toLowerCase() === q ||
          l.user?.code?.toLowerCase() === q
      );
      if (found) {
        setSelectedLoan(found);
        setActiveTab("checkin");
      }
    }
  }, [initialQuery, loans]);

  // Focus input khi đổi tab
  useEffect(() => {
    if (activeTab === "checkout") {
      setTimeout(() => checkoutInputRef.current?.focus(), 150);
    } else {
      setTimeout(() => returnInputRef.current?.focus(), 150);
    }
    setErrorMessage(null);
  }, [activeTab]);

  // --------------------------------------------------------------------------
  // XỬ LÝ TAB 1: GIAO SÁCH (CHECKOUT)
  // --------------------------------------------------------------------------
  const handleSearchReservation = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage(null);
    setCheckoutSuccess(null);

    const term = checkoutCodeInput.trim().toLowerCase();
    if (!term) return;

    const found = reservations.find(
      (r) =>
        r.code.toLowerCase() === term ||
        r.user?.code?.toLowerCase() === term ||
        r.user?.email?.toLowerCase() === term
    );

    if (found) {
      setSelectedReservation(found);
    } else {
      setErrorMessage(
        `Không tìm thấy phiếu giữ chỗ phù hợp với từ khóa "${checkoutCodeInput}". Vui lòng kiểm tra lại mã RES-2026-... hoặc MSSV.`
      );
      setSelectedReservation(null);
    }
  };

  const handleSelectReservationFromList = (item: any) => {
    setCheckoutCodeInput(item.code);
    setSelectedReservation(item);
    setCheckoutSuccess(null);
    setErrorMessage(null);
  };

  const handleConfirmCheckout = async () => {
    if (!selectedReservation) return;
    setActionLoading(true);
    setErrorMessage(null);

    try {
      const res = await adminCheckoutApi({
        reservationCode: selectedReservation.code,
      });

      setCheckoutSuccess(res);
      setSuccessToast(`Giao sách thành công! Phiếu mượn: ${res.loan?.code}`);
      setSessionStats((prev) => ({ ...prev, checkouts: prev.checkouts + 1 }));

      // Làm mới danh sách
      await fetchData();
      setSelectedReservation(null);
      setCheckoutCodeInput("");
    } catch (err: any) {
      setErrorMessage(err.message || "Không thể thực hiện giao sách tại quầy.");
    } finally {
      setActionLoading(false);
      setTimeout(() => setSuccessToast(null), 5000);
    }
  };

  // --------------------------------------------------------------------------
  // XỬ LÝ TAB 2: NHẬN TRẢ SÁCH (CHECK-IN)
  // --------------------------------------------------------------------------
  const handleSearchLoan = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage(null);
    setReturnSuccess(null);

    const term = returnCodeInput.trim().toLowerCase();
    if (!term) return;

    const found = loans.find(
      (l) =>
        l.code.toLowerCase() === term ||
        l.copy?.barcode?.toLowerCase() === term ||
        l.user?.code?.toLowerCase() === term
    );

    if (found) {
      setSelectedLoan(found);
    } else {
      setErrorMessage(
        `Không tìm thấy lượt mượn nào phù hợp với mã vạch / mã mượn "${returnCodeInput}".`
      );
      setSelectedLoan(null);
    }
  };

  const handleSelectLoanFromList = (item: any) => {
    setReturnCodeInput(item.copy?.barcode || item.code);
    setSelectedLoan(item);
    setReturnSuccess(null);
    setErrorMessage(null);
  };

  const handleConfirmReturn = async () => {
    if (!selectedLoan) return;
    setActionLoading(true);
    setErrorMessage(null);

    try {
      const res = await adminReturnApi({
        loanId: selectedLoan.id,
        barcode: selectedLoan.copy?.barcode,
        loanCode: selectedLoan.code,
      });

      setReturnSuccess(res);
      setSuccessToast(`Nhận trả sách thành công cho ấn phẩm: ${selectedLoan.copy?.book?.title}`);
      setSessionStats((prev) => ({
        ...prev,
        returns: prev.returns + 1,
        finesCollected: prev.finesCollected + (res.fineAmount || 0),
      }));

      // Làm mới danh sách
      await fetchData();
      setSelectedLoan(null);
      setReturnCodeInput("");
    } catch (err: any) {
      setErrorMessage(err.message || "Không thể nhận trả sách tại quầy.");
    } finally {
      setActionLoading(false);
      setTimeout(() => setSuccessToast(null), 5000);
    }
  };

  // Danh sách phiếu giữ chỗ chờ nhận (READY hoặc PENDING)
  const pendingReservations = reservations.filter(
    (r) => ["READY", "PENDING"].includes(r.status)
  );

  // Danh sách mượn đang lưu hành (ACTIVE hoặc OVERDUE)
  const activeLoans = loans.filter((l) => ["ACTIVE", "OVERDUE"].includes(l.status));

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {successToast && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-700 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2.5 text-xs font-semibold animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Header Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-[#0051d5]/10 text-[#0051d5]">
              <ArrowLeftRight className="w-5 h-5" />
            </span>
            <span className="text-xs font-bold text-[#0051d5] tracking-wide uppercase">
              Phân Hệ Quầy Lưu Thông Trực Tiếp
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#022448] mt-1.5 tracking-tight font-headline-display">
            Quầy Lưu Thông — Xử Lý Mượn & Nhận Trả Tài Liệu
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Thao tác giao sách theo phiếu giữ chỗ 48h (RES-...) và nhận hoàn trả tài liệu vào kho (Barcode / LOAN-...).
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            type="button"
            onClick={fetchData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Làm mới danh sách</span>
          </button>
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Ca trực Quầy 01 · Sẵn sàng</span>
          </div>
        </div>
      </div>

      {/* Error Message Box */}
      {errorMessage && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-xs font-medium text-red-800 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold text-red-900">Thông báo lỗi nghiệp vụ:</p>
            <p className="mt-0.5">{errorMessage}</p>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-red-500 hover:text-red-700 p-1"
          >
            ✕
          </button>
        </div>
      )}

      {/* 2 Main Operation Tabs */}
      <div className="flex border-b border-slate-200 gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("checkout")}
          className={`flex items-center gap-2 px-5 py-3 rounded-t-xl text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === "checkout"
              ? "border-[#0051d5] text-[#0051d5] bg-white shadow-2xs"
              : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/60"
          }`}
        >
          <ScanLine className="w-4 h-4" />
          <span>Giao Sách Theo Phiếu Giữ Chỗ (Checkout)</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
              activeTab === "checkout"
                ? "bg-[#0051d5] text-white"
                : "bg-slate-200 text-slate-700"
            }`}
          >
            {pendingReservations.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("checkin")}
          className={`flex items-center gap-2 px-5 py-3 rounded-t-xl text-xs sm:text-sm font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === "checkin"
              ? "border-[#0051d5] text-[#0051d5] bg-white shadow-2xs"
              : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/60"
          }`}
        >
          <ArrowLeftRight className="w-4 h-4" />
          <span>Nhận Hoàn Trả Sách (Check-in)</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
              activeTab === "checkin"
                ? "bg-[#0051d5] text-white"
                : "bg-slate-200 text-slate-700"
            }`}
          >
            {activeLoans.length}
          </span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: GIAO SÁCH THEO PHIẾU GIỮ CHỖ (CHECKOUT) */}
      {/* ========================================================================= */}
      {activeTab === "checkout" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Cột trái: Quét mã & Thẻ xử lý giao sách (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            {/* Thanh Scanner / Tìm kiếm */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
              <label
                htmlFor="checkoutScanInput"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2"
              >
                Quét Mã Phiếu Giữ Chỗ (RES-...) hoặc Mã Bạn Đọc (MSSV)
              </label>
              <form onSubmit={handleSearchReservation} className="flex gap-2">
                <div className="relative flex-1">
                  <ScanLine className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="checkoutScanInput"
                    name="checkoutScanInput"
                    ref={checkoutInputRef}
                    type="text"
                    value={checkoutCodeInput}
                    onChange={(e) => setCheckoutCodeInput(e.target.value)}
                    placeholder="Nhập hoặc quét mã: RES-2026-XXXXXX hoặc MSSV..."
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#0051d5] focus:border-transparent transition-all"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#022448] hover:bg-[#0051d5] text-white transition-colors cursor-pointer shrink-0 shadow-2xs"
                >
                  Tìm phiếu
                </button>
              </form>
            </div>

            {/* Success Receipt Card (Nếu vừa giao thành công) */}
            {checkoutSuccess && (
              <div className="bg-emerald-50/80 border border-emerald-300 rounded-2xl p-5 shadow-xs space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span>Lập Phiếu Mượn Thành Công</span>
                  </div>
                  <span className="font-mono text-xs px-2.5 py-1 rounded bg-emerald-200 text-emerald-900 font-bold">
                    {checkoutSuccess.loan?.code}
                  </span>
                </div>
                <p className="text-xs text-emerald-900">
                  {checkoutSuccess.message}
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-emerald-200">
                  <div>
                    <span className="text-emerald-700">Ngày mượn: </span>
                    <strong className="text-emerald-900">
                      {new Date(checkoutSuccess.loan?.borrowedAt).toLocaleDateString("vi-VN")}
                    </strong>
                  </div>
                  <div>
                    <span className="text-emerald-700">Hạn trả (+14 ngày): </span>
                    <strong className="text-emerald-900 font-bold">
                      {new Date(checkoutSuccess.loan?.dueDate).toLocaleDateString("vi-VN")}
                    </strong>
                  </div>
                </div>
                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setCheckoutSuccess(null)}
                    className="text-xs font-bold text-emerald-800 hover:text-emerald-950 underline cursor-pointer"
                  >
                    Đóng thông báo
                  </button>
                </div>
              </div>
            )}

            {/* Chi tiết phiếu giữ chỗ được chọn để giao */}
            {selectedReservation ? (
              <div className="bg-white rounded-2xl border-2 border-[#0051d5]/30 p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-black px-2.5 py-0.5 rounded bg-blue-100 text-[#0051d5]">
                        {selectedReservation.code}
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                        Giữ chỗ 48h
                      </span>
                    </div>
                    <h3 className="font-bold text-[#022448] text-base mt-2">
                      {selectedReservation.book?.title}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Tác giả: {selectedReservation.book?.author} · Chuyên ngành:{" "}
                      {selectedReservation.book?.category}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedReservation(null)}
                    className="text-xs text-slate-400 hover:text-slate-700 cursor-pointer p-1"
                  >
                    Bỏ chọn
                  </button>
                </div>

                {/* Thông tin độc giả & Bản sao */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                    <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px]">
                      Thông tin Bạn Đọc
                    </span>
                    <p className="font-bold text-slate-900 text-sm">
                      {selectedReservation.user?.name}
                    </p>
                    <p className="text-slate-600 font-mono">
                      MSSV: <strong>{selectedReservation.user?.code}</strong>
                    </p>
                    <p className="text-slate-500 truncate">{selectedReservation.user?.email}</p>
                  </div>

                  <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-200/80 space-y-1">
                    <span className="font-bold text-[#0051d5] uppercase tracking-wider text-[10px]">
                      Bản Sao Vật Lý Khóa Kệ
                    </span>
                    <p className="font-mono font-bold text-slate-900 text-sm flex items-center gap-1">
                      <Barcode className="w-4 h-4 text-[#0051d5]" />
                      <span>{selectedReservation.copy?.barcode || "Đang lấy bản sao khả dụng"}</span>
                    </p>
                    <p className="text-slate-600">
                      Vị trí kệ:{" "}
                      <strong className="text-amber-700">
                        {selectedReservation.copy?.shelfLocation || "Khu kệ mượn lưu hành"}
                      </strong>
                    </p>
                    <p className="text-slate-500">
                      Hạn nhận 48h:{" "}
                      {selectedReservation.expiresAt
                        ? new Date(selectedReservation.expiresAt).toLocaleTimeString("vi-VN", {
                            hour: "2-digit",
                            minute: "2-digit",
                            day: "2-digit",
                            month: "2-digit",
                          })
                        : "48 giờ"}
                    </p>
                  </div>
                </div>

                {/* Nút xác nhận giao sách */}
                <div className="pt-2 flex items-center justify-between gap-3">
                  <div className="text-xs text-slate-500">
                    Kỳ hạn mượn mặc định: <strong>14 ngày</strong> (gia hạn tối đa 2 lần).
                  </div>

                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={handleConfirmCheckout}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-[#0051d5] hover:bg-[#022448] text-white transition-all shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {actionLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Đang tạo phiếu mượn...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Xác Nhận Giao Sách (Checkout)</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50/70 border border-dashed border-slate-300 rounded-2xl p-8 text-center">
                <ScanLine className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                <h4 className="font-bold text-slate-700 text-sm">
                  Chưa chọn phiếu giữ chỗ nào
                </h4>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Quét mã vạch trên phiếu voucher hoặc bấm vào danh sách chờ bên cạnh để nạp thông tin giao sách.
                </p>
              </div>
            )}
          </div>

          {/* Cột phải: Danh sách phiếu giữ chỗ chờ giao (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-600" />
                  <h3 className="font-bold text-[#022448] text-sm">
                    Phiếu Giữ Chỗ Chờ Giao Tại Quầy
                  </h3>
                </div>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                  {pendingReservations.length} phiếu
                </span>
              </div>

              {/* Danh sách */}
              <div className="mt-3 divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
                {pendingReservations.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-400">
                    Không có phiếu giữ chỗ nào đang chờ giao
                  </div>
                ) : (
                  pendingReservations.map((item) => {
                    const isSelected = selectedReservation?.id === item.id;
                    return (
                      <div
                        key={item.id}
                        className={`py-3 px-2 rounded-xl transition-colors space-y-1.5 ${
                          isSelected ? "bg-blue-50 border border-blue-200" : "hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold text-[#0051d5]">
                            {item.code}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleSelectReservationFromList(item)}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold bg-[#022448] text-white hover:bg-[#0051d5] transition-colors cursor-pointer"
                          >
                            Chọn xử lý
                          </button>
                        </div>
                        <h5 className="font-bold text-slate-900 text-xs line-clamp-1">
                          {item.book?.title}
                        </h5>
                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span>
                            {item.user?.name} ({item.user?.code})
                          </span>
                          <span className="font-medium text-amber-700">
                            {item.copy?.shelfLocation || "Kệ E-04"}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-400">
              Mẹo: Có thể dùng máy quét Barcode quét thẳng mã trên điện thoại của độc giả.
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: NHẬN TRẢ SÁCH (CHECK-IN) */}
      {/* ========================================================================= */}
      {activeTab === "checkin" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Cột trái: Quét mã trả sách & Thẻ xử lý nhận trả (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            {/* Thanh Scanner / Tìm kiếm */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
              <label
                htmlFor="returnScanInput"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2"
              >
                Quét Barcode Trên Gáy Sách (UL-...) hoặc Mã Phiếu Mượn (LN-...)
              </label>
              <form onSubmit={handleSearchLoan} className="flex gap-2">
                <div className="relative flex-1">
                  <Barcode className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    id="returnScanInput"
                    name="returnScanInput"
                    ref={returnInputRef}
                    type="text"
                    value={returnCodeInput}
                    onChange={(e) => setReturnCodeInput(e.target.value)}
                    placeholder="Nhập hoặc quét mã vạch: UL-AI-01 hoặc LN-2026-..."
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#0051d5] focus:border-transparent transition-all"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#022448] hover:bg-[#0051d5] text-white transition-colors cursor-pointer shrink-0 shadow-2xs"
                >
                  Tìm lượt mượn
                </button>
              </form>
            </div>

            {/* Success Receipt Card (Nếu vừa nhận trả thành công) */}
            {returnSuccess && (
              <div className="bg-emerald-50/80 border border-emerald-300 rounded-2xl p-5 shadow-xs space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span>Đã Nhận Trả Tài Liệu Thành Công</span>
                  </div>
                  <span className="font-mono text-xs px-2.5 py-1 rounded bg-emerald-200 text-emerald-900 font-bold">
                    {returnSuccess.loan?.copy?.barcode}
                  </span>
                </div>
                <p className="text-xs text-emerald-900 font-medium">
                  {returnSuccess.message}
                </p>

                {returnSuccess.isOverdue && (
                  <div className="p-3 bg-red-100/80 border border-red-300 rounded-xl text-xs text-red-900 flex items-center justify-between">
                    <div>
                      <p className="font-bold">Khoản phạt quá hạn phát sinh:</p>
                      <p>
                        {returnSuccess.daysOverdue} ngày trễ · Tổng phạt:{" "}
                        <strong>{returnSuccess.fineAmount?.toLocaleString("vi-VN")} đ</strong>
                      </p>
                    </div>
                    <Link
                      href="/admin/phi-phat"
                      className="px-3 py-1.5 rounded-lg bg-red-700 text-white font-bold text-xs hover:bg-red-800 transition-colors"
                    >
                      Thu phí phạt →
                    </Link>
                  </div>
                )}

                {returnSuccess.nextPatron && (
                  <div className="p-3 bg-amber-100/80 border border-amber-300 rounded-xl text-xs text-amber-900">
                    <p className="font-bold">Đã tự động điều phối cho bạn đọc trong hàng đợi:</p>
                    <p>
                      Bạn đọc: <strong>{returnSuccess.nextPatron.userName}</strong> (
                      {returnSuccess.nextPatron.userCode}) · Mã phiếu mới:{" "}
                      <span className="font-mono font-bold">
                        {returnSuccess.nextPatron.reservationCode}
                      </span>
                    </p>
                  </div>
                )}

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setReturnSuccess(null)}
                    className="text-xs font-bold text-emerald-800 hover:text-emerald-950 underline cursor-pointer"
                  >
                    Đóng thông báo
                  </button>
                </div>
              </div>
            )}

            {/* Chi tiết lượt mượn được chọn để nhận trả */}
            {selectedLoan ? (
              (() => {
                const isOverdue = new Date() > new Date(selectedLoan.dueDate);
                const diffTime = new Date().getTime() - new Date(selectedLoan.dueDate).getTime();
                const daysOverdue = isOverdue
                  ? Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)))
                  : 0;
                const estFine = daysOverdue * 5000;

                return (
                  <div className="bg-white rounded-2xl border-2 border-[#0051d5]/30 p-5 sm:p-6 shadow-sm space-y-4">
                    <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-black px-2.5 py-0.5 rounded bg-slate-100 text-slate-800">
                            {selectedLoan.code}
                          </span>
                          <span
                            className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                              isOverdue
                                ? "bg-red-100 text-red-800 border border-red-300"
                                : "bg-emerald-100 text-emerald-800 border border-emerald-300"
                            }`}
                          >
                            {isOverdue ? `Quá hạn trả (${daysOverdue} ngày)` : "Đang mượn hợp lệ"}
                          </span>
                        </div>
                        <h3 className="font-bold text-[#022448] text-base mt-2">
                          {selectedLoan.copy?.book?.title}
                        </h3>
                        <p className="text-xs text-slate-500">
                          Tác giả: {selectedLoan.copy?.book?.author}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedLoan(null)}
                        className="text-xs text-slate-400 hover:text-slate-700 cursor-pointer p-1"
                      >
                        Bỏ chọn
                      </button>
                    </div>

                    {/* Thông tin chi tiết */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                        <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px]">
                          Thông tin Bạn Đọc Mượn
                        </span>
                        <p className="font-bold text-slate-900 text-sm">
                          {selectedLoan.user?.name}
                        </p>
                        <p className="text-slate-600 font-mono">
                          MSSV: <strong>{selectedLoan.user?.code}</strong>
                        </p>
                        <p className="text-slate-500 truncate">{selectedLoan.user?.email}</p>
                      </div>

                      <div
                        className={`p-3 rounded-xl border space-y-1 ${
                          isOverdue
                            ? "bg-red-50/70 border-red-200 text-red-950"
                            : "bg-slate-50 border-slate-200"
                        }`}
                      >
                        <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px]">
                          Kỳ Hạn Mượn & Phí Phạt
                        </span>
                        <p className="font-mono font-bold text-slate-900 text-sm flex items-center gap-1">
                          <Barcode className="w-4 h-4 text-[#0051d5]" />
                          <span>Mã vạch: {selectedLoan.copy?.barcode}</span>
                        </p>
                        <p className="text-slate-600">
                          Ngày mượn:{" "}
                          <strong>
                            {new Date(selectedLoan.borrowedAt).toLocaleDateString("vi-VN")}
                          </strong>
                        </p>
                        <p className={isOverdue ? "font-bold text-red-700" : "text-slate-700"}>
                          Hạn trả: {new Date(selectedLoan.dueDate).toLocaleDateString("vi-VN")}
                        </p>
                        {isOverdue && (
                          <p className="font-bold text-red-700 pt-1 border-t border-red-200">
                            Tiền phạt dự kiến: {estFine.toLocaleString("vi-VN")} đ
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Nút xác nhận nhận trả */}
                    <div className="pt-2 flex items-center justify-between gap-3">
                      <div className="text-xs text-slate-500">
                        Hệ thống sẽ tự kiểm tra hàng đợi đặt trước và hoàn trả trạng thái bản sao.
                      </div>

                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={handleConfirmReturn}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-[#022448] hover:bg-[#0051d5] text-white transition-all shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {actionLoading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Đang xử lý nhận trả...</span>
                          </>
                        ) : (
                          <>
                            <ArrowLeftRight className="w-4 h-4" />
                            <span>Xác Nhận Nhận Trả Sách (Check-in)</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="bg-slate-50/70 border border-dashed border-slate-300 rounded-2xl p-8 text-center">
                <Barcode className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                <h4 className="font-bold text-slate-700 text-sm">
                  Chưa chọn lượt mượn nào để trả
                </h4>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Quét mã vạch dán trên gáy sách hoặc bấm chọn từ danh sách đang mượn bên cạnh để nạp phiếu.
                </p>
              </div>
            )}
          </div>

          {/* Cột phải: Danh sách sách đang lưu mượn (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#0051d5]" />
                  <h3 className="font-bold text-[#022448] text-sm">
                    Sách Đang Mượn & Quá Hạn Cần Thu Hồi
                  </h3>
                </div>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-[#0051d5] border border-blue-200">
                  {activeLoans.length} cuốn
                </span>
              </div>

              {/* Danh sách */}
              <div className="mt-3 divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
                {activeLoans.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-400">
                    Không có tài liệu nào đang được mượn
                  </div>
                ) : (
                  activeLoans.map((item) => {
                    const isOverdue = new Date() > new Date(item.dueDate);
                    const isSelected = selectedLoan?.id === item.id;
                    return (
                      <div
                        key={item.id}
                        className={`py-3 px-2 rounded-xl transition-colors space-y-1.5 ${
                          isSelected ? "bg-blue-50 border border-blue-200" : "hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold text-slate-700">
                            {item.copy?.barcode || item.code}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleSelectLoanFromList(item)}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold bg-[#022448] text-white hover:bg-[#0051d5] transition-colors cursor-pointer"
                          >
                            Chọn nhận trả
                          </button>
                        </div>
                        <h5 className="font-bold text-slate-900 text-xs line-clamp-1">
                          {item.copy?.book?.title}
                        </h5>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-500">
                            {item.user?.name} ({item.user?.code})
                          </span>
                          <span
                            className={`font-semibold ${
                              isOverdue ? "text-red-700" : "text-slate-600"
                            }`}
                          >
                            Hạn: {new Date(item.dueDate).toLocaleDateString("vi-VN")}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-400">
              Kiểm tra tình trạng vật lý (hỏng, rách bìa) trước khi xác nhận nhận trả vào kho.
            </div>
          </div>
        </div>
      )}

      {/* Thống kê nhanh trong phiên làm việc tại quầy */}
      <div className="bg-slate-50 rounded-2xl border border-slate-200/80 p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
        <div>
          <span className="text-[11px] font-bold text-slate-500 uppercase">
            Giao Sách Phiên Này
          </span>
          <p className="text-xl font-black text-[#0051d5] mt-0.5">
            {sessionStats.checkouts} lượt
          </p>
        </div>
        <div>
          <span className="text-[11px] font-bold text-slate-500 uppercase">
            Nhận Trả Phiên Này
          </span>
          <p className="text-xl font-black text-emerald-700 mt-0.5">
            {sessionStats.returns} cuốn
          </p>
        </div>
        <div>
          <span className="text-[11px] font-bold text-slate-500 uppercase">
            Tiền Phạt Thu Tại Quầy
          </span>
          <p className="text-xl font-black text-red-700 mt-0.5">
            {sessionStats.finesCollected.toLocaleString("vi-VN")} đ
          </p>
        </div>
        <div>
          <span className="text-[11px] font-bold text-slate-500 uppercase">
            Quy Định Mượn Trả
          </span>
          <p className="text-xs font-semibold text-slate-700 mt-1">
            14 ngày · 5 cuốn max
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AdminLuuThongPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-slate-500">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#0051d5] mb-2" />
          <p className="text-sm font-semibold">Đang nạp dữ liệu Quầy Lưu thông...</p>
        </div>
      }
    >
      <CirculationDeskContent />
    </Suspense>
  );
}
