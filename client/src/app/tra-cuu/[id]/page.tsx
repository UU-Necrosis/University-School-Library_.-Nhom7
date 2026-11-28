"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Breadcrumb, Badge, Button } from "@/components/ui";
import { getBookDetailApi, createReservationApi, BookDto, ReservationDto } from "@/services/libraryApi";
import { toggleSavedBook, isBookSaved } from "@/data/catalog";
import { useAuth } from "@/context/AuthContext";
import { ReservationSuccessModal } from "@/components/ui/ReservationSuccessModal";
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  AlertCircle,
  Clock,
  MapPin,
  Barcode,
  Users,
  Loader2,
  BookOpen,
} from "lucide-react";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function BookDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const bookId = resolvedParams.id;
  const router = useRouter();
  const { authStatus } = useAuth();

  const [book, setBook] = useState<BookDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"copies" | "desc">("copies");
  const [isBookmarked, setIsBookmarked] = useState(false);

  // Reservation state
  const [reserving, setReserving] = useState(false);
  const [successReservation, setSuccessReservation] = useState<ReservationDto | null>(null);
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setLoading(true);
        const res = await getBookDetailApi(bookId);
        if (res && res.data) {
          setBook(res.data);
          setIsBookmarked(isBookSaved(res.data.id) || isBookSaved(res.data.slug));
        }
      } catch (err: any) {
        console.error("Lỗi khi tải chi tiết sách:", err);
        setToastMessage({
          type: "error",
          text: err.message || "Không thể tải thông tin ấn phẩm",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [bookId]);

  const handleToggleBookmark = () => {
    if (!book) return;
    const nextSaved = toggleSavedBook(book.id);
    setIsBookmarked(nextSaved);
    setToastMessage({
      type: "success",
      text: nextSaved
        ? `Đã lưu cuốn "${book.title}" vào tủ sách cá nhân!`
        : `Đã bỏ lưu cuốn "${book.title}".`,
    });
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleReserve = async () => {
    if (!book) return;

    if (authStatus !== "authenticated") {
      setToastMessage({
        type: "info",
        text: "Vui lòng đăng nhập để thực hiện đặt mượn sách",
      });
      setTimeout(() => {
        router.push(`/login?redirect=/tra-cuu/${bookId}`);
      }, 1200);
      return;
    }

    try {
      setReserving(true);
      const res = await createReservationApi(book.id);
      if (res && res.data) {
        if (res.data.type === "HOLD_PICKUP") {
          setBook((prev) =>
            prev
              ? {
                  ...prev,
                  availableCopies: Math.max(0, prev.availableCopies - 1),
                  available: prev.availableCopies - 1 > 0,
                }
              : prev
          );
        }
        setSuccessReservation(res.data);
      }
    } catch (err: any) {
      setToastMessage({
        type: "error",
        text: err.message || "Đặt sách không thành công. Vui lòng thử lại.",
      });
      setTimeout(() => setToastMessage(null), 5000);
    } finally {
      setReserving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-surface">
        <Header />
        <main className="w-full pt-32 flex-1 pb-space-xl flex items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-slate-500">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-sm font-medium">Đang tải thông tin ấn phẩm từ thư viện số...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen flex flex-col bg-surface">
        <Header />
        <main className="w-full pt-32 flex-1 pb-space-xl max-w-7xl mx-auto px-4 text-center">
          <div className="p-12 bg-white rounded-2xl border border-slate-200">
            <BookOpen className="w-12 h-12 text-slate-400 mx-auto mb-3" />
            <h2 className="text-xl font-bold text-slate-900">Không tìm thấy ấn phẩm</h2>
            <p className="text-sm text-slate-500 mt-1 mb-4">Ấn phẩm này không tồn tại hoặc đã được chuyển kho.</p>
            <Link
              href="/danh-muc"
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm font-medium rounded-xl hover:bg-primary/90"
            >
              Về danh mục sách
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const isAvailable = book.availableCopies > 0;

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Header />

      <main className="w-full pt-32 flex-1 pb-space-xl">
        {/* Breadcrumb Header */}
        <section className="bg-surface-container-low border-b border-outline-variant/30 py-space-md px-space-md lg:px-margin">
          <div className="max-w-7xl mx-auto">
            <Breadcrumb
              items={[
                { label: "Trang chủ", href: "/", icon: "home" },
                { label: "Danh mục sách", href: "/danh-muc" },
                { label: book.title },
              ]}
            />
          </div>
        </section>

        {/* Toast Alert */}
        {toastMessage && (
          <div className="max-w-7xl mx-auto px-space-md lg:px-margin mt-4">
            <div
              className={`p-3.5 rounded-xl border text-sm font-medium flex items-center justify-between shadow-sm animate-in fade-in ${
                toastMessage.type === "success"
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : toastMessage.type === "error"
                  ? "bg-red-50 border-red-200 text-red-800"
                  : "bg-blue-50 border-blue-200 text-blue-800"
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

        {/* Book Details Hero */}
        <section className="max-w-7xl mx-auto py-space-lg px-space-md lg:px-margin">
          <div className="bg-surface-container-lowest rounded-2xl border border-surface-container-high p-6 lg:p-8 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {/* Cover Column */}
              <div className="md:col-span-1 flex flex-col items-center">
                <div className="w-full max-w-[220px] aspect-[3/4] rounded-xl overflow-hidden shadow-md border border-slate-200 bg-slate-100 flex items-center justify-center relative">
                  {book.coverUrl ? (
                    <img
                      src={book.coverUrl}
                      alt={book.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center p-4 text-center text-slate-400">
                      <BookOpen className="w-12 h-12 mb-2" />
                      <span className="text-xs font-semibold">{book.category}</span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleToggleBookmark}
                  className={`mt-4 w-full max-w-[220px] py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    isBookmarked
                      ? "bg-red-50 text-red-600 border-red-200 hover:bg-red-100"
                      : "bg-surface-container-low text-slate-700 border-surface-container-high hover:bg-surface-container"
                  }`}
                >
                  {isBookmarked ? (
                    <>
                      <BookmarkCheck className="w-4 h-4 text-red-600" />
                      <span>Đã lưu trong Tủ sách</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4" />
                      <span>Lưu vào Tủ sách cá nhân</span>
                    </>
                  )}
                </button>
              </div>

              {/* Info Column */}
              <div className="md:col-span-3 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-secondary/10 text-secondary border border-secondary/20">
                    {book.category}
                  </span>
                  {book.ddcCode && (
                    <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                      {book.ddcCode}
                    </span>
                  )}
                </div>

                <h1 className="text-2xl lg:text-3xl font-bold text-primary tracking-tight leading-snug">
                  {book.title}
                </h1>

                <p className="text-sm text-slate-600">
                  Tác giả: <strong className="text-slate-900">{book.author}</strong>
                </p>

                {/* Metadata Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3 border-y border-slate-100 text-xs">
                  <div>
                    <span className="text-slate-400 block">Năm xuất bản</span>
                    <strong className="text-slate-800">{book.publishYear || 2024}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Nhà xuất bản</span>
                    <strong className="text-slate-800 truncate block">{book.publisher || "ĐHQG TP.HCM"}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Mã ISBN</span>
                    <strong className="text-slate-800 font-mono truncate block">{book.isbn || "Đang cập nhật"}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Hàng đợi chờ</span>
                    <strong className="text-blue-600">{book.waitlistCount || 0} bạn đọc</strong>
                  </div>
                </div>

                {/* Action CTA Bar */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    {isAvailable ? (
                      <>
                        <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                        <div>
                          <span className="text-sm font-bold text-emerald-800">
                            Còn {book.availableCopies} trên {book.totalCopies} bản sao trên kệ
                          </span>
                          <p className="text-xs text-slate-500">Giữ chỗ 48h nhận tài liệu tại quầy</p>
                        </div>
                      </>
                    ) : (
                      <>
                        <span className="w-3 h-3 rounded-full bg-red-500" />
                        <div>
                          <span className="text-sm font-bold text-red-800">
                            Hiện đã mượn hết ({book.totalCopies} bản sao)
                          </span>
                          <p className="text-xs text-slate-500">Đăng ký vào hàng đợi ưu tiên khi có sách trả</p>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    {isAvailable ? (
                      <button
                        type="button"
                        disabled={reserving}
                        onClick={handleReserve}
                        className="w-full sm:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                      >
                        {reserving ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Clock className="w-4 h-4" />
                        )}
                        <span>Đặt Mượn Giữ Chỗ (48h)</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={reserving}
                        onClick={handleReserve}
                        className="w-full sm:w-auto px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-semibold text-sm rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                      >
                        {reserving ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Users className="w-4 h-4" />
                        )}
                        <span>Đăng Ký Hàng Đợi (Waitlist)</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Copies & Details Tabs */}
            <div className="mt-8 pt-6 border-t border-slate-100">
              <div className="flex items-center gap-4 border-b border-slate-200 pb-2 mb-4">
                <button
                  type="button"
                  onClick={() => setActiveTab("copies")}
                  className={`pb-2 px-1 text-sm font-bold transition-colors border-b-2 ${
                    activeTab === "copies"
                      ? "border-primary text-primary"
                      : "border-transparent text-slate-500 hover:text-slate-800"
                  }`}
                >
                  Bản sao vật lý trên kệ ({book.copies?.length || 0})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("desc")}
                  className={`pb-2 px-1 text-sm font-bold transition-colors border-b-2 ${
                    activeTab === "desc"
                      ? "border-primary text-primary"
                      : "border-transparent text-slate-500 hover:text-slate-800"
                  }`}
                >
                  Mô tả tóm tắt nội dung
                </button>
              </div>

              {activeTab === "copies" ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-50 text-slate-500 border-b border-slate-200">
                        <th className="py-2.5 px-3 font-semibold">Mã ĐKCB (Barcode)</th>
                        <th className="py-2.5 px-3 font-semibold">Vị trí lưu trữ / Kệ</th>
                        <th className="py-2.5 px-3 font-semibold">Tình trạng</th>
                        <th className="py-2.5 px-3 font-semibold text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {book.copies && book.copies.length > 0 ? (
                        book.copies.map((copy) => (
                          <tr key={copy.id || copy.barcode} className="hover:bg-slate-50/60">
                            <td className="py-3 px-3 font-mono font-semibold text-slate-800">
                              <div className="flex items-center gap-1.5">
                                <Barcode className="w-4 h-4 text-slate-400" />
                                <span>{copy.barcode}</span>
                              </div>
                            </td>
                            <td className="py-3 px-3 text-slate-600">
                              <div className="flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span>{copy.shelfLocation || "Khu kệ chuyên ngành"}</span>
                              </div>
                            </td>
                            <td className="py-3 px-3">
                              {copy.status === "AVAILABLE" ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                  Có sẵn
                                </span>
                              ) : copy.status === "RESERVED" ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                  Đang giữ chỗ 48h
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                                  Đang mượn
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-3 text-right">
                              {copy.status === "AVAILABLE" ? (
                                <button
                                  type="button"
                                  onClick={handleReserve}
                                  className="text-primary hover:underline font-semibold"
                                >
                                  Giữ chỗ cuốn này
                                </button>
                              ) : (
                                <span className="text-slate-400 italic">Không khả dụng</span>
                              )}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={4} className="py-6 text-center text-slate-400">
                            Chưa có dữ liệu bản sao cá biệt
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-sm text-slate-700 leading-relaxed py-2 max-w-4xl">
                  <p>{book.description || "Chưa có bản mô tả chi tiết cho ấn phẩm này."}</p>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* Modal Phiếu Giữ Chỗ Thành Công */}
      <ReservationSuccessModal
        reservation={successReservation}
        onClose={() => setSuccessReservation(null)}
      />
    </div>
  );
}
