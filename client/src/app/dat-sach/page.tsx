"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Breadcrumb } from "@/components/ui";
import { getBooksApi, createReservationApi, BookDto, ReservationDto } from "@/services/libraryApi";
import { useAuth } from "@/context/AuthContext";
import { ReservationSuccessModal } from "@/components/ui/ReservationSuccessModal";
import { CheckCircle2, AlertCircle, Loader2, BookOpen, Clock, Users } from "lucide-react";

function ReserveContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { authStatus } = useAuth();
  const preselectedBookId = searchParams?.get("bookId");

  const [books, setBooks] = useState<BookDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBook, setSelectedBook] = useState<BookDto | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [successReservation, setSuccessReservation] = useState<ReservationDto | null>(null);
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setLoading(true);
        const res = await getBooksApi();
        setBooks(res.data || []);

        if (preselectedBookId && res.data) {
          const found = res.data.find(
            (b) => b.id === preselectedBookId || b.slug === preselectedBookId
          );
          if (found) {
            setSelectedBook(found);
            setModalOpen(true);
          }
        }
      } catch (err: any) {
        console.error("Lỗi khi tải danh sách sách:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [preselectedBookId]);

  const filteredBooks = books.filter((b) => {
    const matchSearch =
      b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.ddcCode && b.ddcCode.toLowerCase().includes(searchTerm.toLowerCase())) ||
      b.category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchSearch;
  });

  const handleOpenReserveModal = (book: BookDto) => {
    setSelectedBook(book);
    setModalOpen(true);
  };

  const handleConfirmReservation = async () => {
    if (!selectedBook) return;

    if (authStatus !== "authenticated") {
      setToastMessage({
        type: "info",
        text: "Vui lòng đăng nhập để thực hiện đặt mượn sách",
      });
      setTimeout(() => {
        router.push(`/login?redirect=/dat-sach?bookId=${selectedBook.id}`);
      }, 1200);
      return;
    }

    try {
      setSubmitting(true);
      const res = await createReservationApi(selectedBook.id);
      if (res && res.data) {
        setModalOpen(false);
        // Cập nhật số bản sao
        if (res.data.type === "HOLD_PICKUP") {
          setBooks((prev) =>
            prev.map((b) =>
              b.id === selectedBook.id
                ? {
                    ...b,
                    availableCopies: Math.max(0, b.availableCopies - 1),
                    available: b.availableCopies - 1 > 0,
                  }
                : b
            )
          );
        }
        setSuccessReservation(res.data);
      }
    } catch (err: any) {
      setToastMessage({
        type: "error",
        text: err.message || "Đặt mượn sách không thành công. Vui lòng thử lại.",
      });
      setTimeout(() => setToastMessage(null), 5000);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Banner */}
      <section className="bg-surface-container-low border-b border-outline-variant/30 py-space-xl px-space-md lg:px-margin">
        <div className="max-w-7xl mx-auto flex flex-col gap-space-md">
          <Breadcrumb
            items={[
              { label: "Trang chủ", href: "/", icon: "home" },
              { label: "Dịch vụ thư viện", href: "/dich-vu" },
              { label: "Đặt trước & Giữ chỗ tài liệu" },
            ]}
          />

          <div className="flex flex-col gap-space-xs">
            <h1 className="font-headline-lg text-headline-lg text-primary font-bold tracking-tight">
              Đăng Ký Đặt Mượn & Giữ Chỗ Tài Liệu
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-3xl">
              Hệ thống tự động cấp Mã phiếu và Mã QR giữ chỗ 48 giờ khi còn bản sao trên kệ, hoặc xếp vào Hàng đợi ưu tiên (Waitlist) khi sách đang được mượn hết.
            </p>
          </div>
        </div>
      </section>

      {/* Toast Alert */}
      {toastMessage && (
        <div className="max-w-7xl mx-auto px-space-md lg:px-margin mt-4">
          <div
            className={`p-3.5 rounded-xl border text-sm font-medium flex items-center justify-between shadow-sm ${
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

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-space-md lg:px-margin py-space-lg space-y-6">
        {/* Search */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center gap-3">
          <span className="material-symbols-outlined text-slate-400">search</span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm kiếm tài liệu cần đặt giữ chỗ theo nhan đề hoặc tác giả..."
            className="w-full text-sm outline-none bg-transparent"
          />
        </div>

        {/* Books Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="p-5 bg-white rounded-2xl border border-slate-200 animate-pulse space-y-3">
                <div className="w-24 h-4 bg-slate-200 rounded" />
                <div className="w-3/4 h-5 bg-slate-200 rounded" />
                <div className="w-1/2 h-4 bg-slate-200 rounded" />
              </div>
            ))}
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-dashed border-slate-200">
            <BookOpen className="w-10 h-10 text-slate-400 mx-auto mb-2" />
            <p className="text-sm text-slate-600 font-medium">Không tìm thấy tài liệu phù hợp</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBooks.map((book) => {
              const isAvailable = book.availableCopies > 0;
              return (
                <div
                  key={book.id}
                  className="p-5 bg-white rounded-2xl border border-slate-200 hover:border-primary/40 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[11px] font-semibold text-secondary bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200">
                      {book.category}
                    </span>
                    <h3 className="font-bold text-slate-900 mt-2 line-clamp-2">{book.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">Tác giả: {book.author}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className={`text-xs font-semibold ${isAvailable ? "text-emerald-700" : "text-amber-700"}`}>
                      {isAvailable ? `Còn ${book.availableCopies} cuốn` : "Hết sách sẵn (Waitlist)"}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleOpenReserveModal(book)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold text-white flex items-center gap-1 ${
                        isAvailable ? "bg-emerald-600 hover:bg-emerald-700" : "bg-amber-500 hover:bg-amber-600"
                      }`}
                    >
                      {isAvailable ? <Clock className="w-3.5 h-3.5" /> : <Users className="w-3.5 h-3.5" />}
                      <span>{isAvailable ? "Giữ chỗ 48h" : "Vào hàng đợi"}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {modalOpen && selectedBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">
              {selectedBook.availableCopies > 0 ? "Xác nhận Đặt Giữ Chỗ (48h)" : "Xác nhận Đăng Ký Hàng Đợi"}
            </h3>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-sm font-bold text-slate-900">{selectedBook.title}</p>
              <p className="text-xs text-slate-500 mt-0.5">{selectedBook.author}</p>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {selectedBook.availableCopies > 0
                ? "Hệ thống sẽ khóa 1 bản sao trên kệ và cấp Mã phiếu + Mã QR có hiệu lực trong vòng 48 giờ để bạn đến quầy nhận sách."
                : "Ấn phẩm này hiện đang được bạn đọc khác mượn hết. Hệ thống sẽ ghi nhận phiếu đặt vào Hàng đợi ưu tiên."}
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmReservation}
                className="px-4 py-2 text-xs font-semibold text-white bg-primary hover:bg-primary/90 rounded-xl flex items-center gap-1.5 disabled:opacity-50"
              >
                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Xác nhận đặt</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Phiếu Giữ Chỗ Thành Công (Mã + QR 48h) */}
      <ReservationSuccessModal
        reservation={successReservation}
        onClose={() => setSuccessReservation(null)}
      />
    </>
  );
}

export default function BookReservationPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Header />

      <main className="w-full pt-32 flex-1 pb-space-xl">
        <Suspense fallback={<div className="p-12 text-center text-slate-500">Đang tải...</div>}>
          <ReserveContent />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
