"use client";

import React, { use, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Breadcrumb } from "@/components/ui";
import { CATEGORIES, toggleSavedBook, isBookSaved } from "@/data/catalog";
import { getBooksApi, createReservationApi, BookDto, ReservationDto } from "@/services/libraryApi";
import { useAuth } from "@/context/AuthContext";
import { ReservationSuccessModal } from "@/components/ui/ReservationSuccessModal";
import { Bookmark, BookmarkCheck, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

interface PageProps {
  params: Promise<{ category: string }>;
}

export default function CategoryDetailPage({ params }: PageProps) {
  const { category: categorySlug } = use(params);
  const router = useRouter();
  const { authStatus } = useAuth();
  const currentCategory = CATEGORIES.find((c) => c.slug === categorySlug);

  const [books, setBooks] = useState<BookDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [availabilityOnly, setAvailabilityOnly] = useState(false);
  const [, setRerender] = useState(0);

  const [reservingBookId, setReservingBookId] = useState<string | null>(null);
  const [successReservation, setSuccessReservation] = useState<ReservationDto | null>(null);
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);

  useEffect(() => {
    const fetchCategoryBooks = async () => {
      try {
        setLoading(true);
        const res = await getBooksApi({
          category: categorySlug,
          availability: availabilityOnly ? "available" : "all",
          q: searchTerm.trim() || undefined,
        });
        setBooks(res.data || []);
      } catch (err: any) {
        console.error("Lỗi khi tải sách theo thể loại:", err);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(() => {
      fetchCategoryBooks();
    }, 200);

    return () => clearTimeout(timer);
  }, [categorySlug, searchTerm, availabilityOnly]);

  const handleToggleSave = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    toggleSavedBook(id);
    setRerender((v) => v + 1);
  };

  const handleQuickReserve = async (book: BookDto, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (authStatus !== "authenticated") {
      setToastMessage({
        type: "info",
        text: "Vui lòng đăng nhập để thực hiện đặt mượn sách",
      });
      setTimeout(() => {
        router.push(`/login?redirect=/danh-muc/${categorySlug}`);
      }, 1200);
      return;
    }

    try {
      setReservingBookId(book.id);
      const res = await createReservationApi(book.id);
      if (res && res.data) {
        if (res.data.type === "HOLD_PICKUP") {
          setBooks((prev) =>
            prev.map((b) =>
              b.id === book.id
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
        text: err.message || "Đặt sách không thành công. Vui lòng thử lại.",
      });
      setTimeout(() => setToastMessage(null), 5000);
    } finally {
      setReservingBookId(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Header />

      <main className="w-full pt-32 flex-1 pb-space-xl">
        {/* Banner Section */}
        <section className="bg-surface-container-low border-b border-outline-variant/30 py-space-xl px-space-md lg:px-margin">
          <div className="max-w-7xl mx-auto flex flex-col gap-space-md">
            <Breadcrumb
              items={[
                { label: "Trang chủ", href: "/", icon: "home" },
                { label: "Danh mục sách", href: "/danh-muc" },
                { label: currentCategory ? currentCategory.name : "Thể loại" },
              ]}
            />

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md">
              <div className="flex flex-col gap-space-xs max-w-3xl">
                <div className="flex items-center gap-2">
                  <span className="font-label-md text-label-md text-secondary uppercase tracking-wider font-semibold">
                    {currentCategory?.ddcRange || "DDC Thư viện"}
                  </span>
                  <span className="text-on-surface-variant/40">•</span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-surface-container-high text-primary">
                    {books.length} đầu sách
                  </span>
                </div>
                <h1 className="font-headline-lg text-headline-lg text-primary font-bold tracking-tight flex items-center gap-2">
                  {currentCategory && (
                    <span className="material-symbols-outlined text-[32px] text-secondary">
                      {currentCategory.icon}
                    </span>
                  )}
                  <span>{currentCategory ? currentCategory.name : "Thể loại sách"}</span>
                </h1>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  {currentCategory?.description || "Các ấn phẩm và tài liệu học thuật theo chủ đề."}
                </p>
              </div>

              <Link
                href="/danh-muc"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-primary font-title-sm text-title-sm transition-colors shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]">view_list</span>
                <span>Xem tất cả danh mục</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Toast Message */}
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

        {/* Content Section */}
        <div className="max-w-7xl mx-auto px-space-md lg:px-margin mt-space-lg">
          {/* Quick Sub-Category Switcher */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-surface-container/60 mb-space-lg">
            {CATEGORIES.map((cat) => {
              const isCurrent = cat.slug === categorySlug;
              return (
                <Link
                  key={cat.slug}
                  href={`/danh-muc/${cat.slug}`}
                  className={`px-4 py-2 rounded-xl font-title-sm text-title-sm whitespace-nowrap transition-all flex items-center gap-2 ${
                    isCurrent
                      ? "bg-primary text-on-primary font-bold shadow-sm"
                      : "bg-surface-container-lowest text-on-surface hover:bg-surface-container border border-surface-container-high"
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">{cat.icon}</span>
                  <span>{cat.name}</span>
                </Link>
              );
            })}
          </div>

          {/* Search & Filter Bar */}
          <div className="bg-surface-container-lowest rounded-2xl p-4 border border-surface-container-high shadow-sm mb-space-lg flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:max-w-md">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
                search
              </span>
              <input
                id="category-detail-search"
                name="categoryDetailSearch"
                aria-label="Tìm kiếm sách trong chuyên mục này"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={`Tìm sách trong ${currentCategory?.name || "thể loại này"}...`}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-surface-container-high bg-surface-container-low/50 text-body-md focus:outline-none focus:ring-2 focus:ring-secondary/40 focus:bg-surface-container-lowest"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary p-1 cursor-pointer"
                  aria-label="Xóa từ khóa tìm kiếm"
                >
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </button>
              )}
            </div>

            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-on-surface shrink-0 select-none">
              <input
                id="category-available-only"
                name="categoryAvailableOnly"
                type="checkbox"
                checked={availabilityOnly}
                onChange={(e) => setAvailabilityOnly(e.target.checked)}
                className="w-4 h-4 rounded text-secondary focus:ring-secondary border-surface-container-high"
              />
              <span>Chỉ hiển thị sách đang có sẵn trên kệ</span>
            </label>
          </div>

          {/* Book Cards Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-lg">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="bg-surface-container-lowest rounded-2xl border border-surface-container-high p-5 space-y-4 animate-pulse"
                >
                  <div className="w-24 h-5 bg-slate-200 rounded-md" />
                  <div className="w-3/4 h-6 bg-slate-200 rounded-md" />
                  <div className="w-1/2 h-4 bg-slate-200 rounded-md" />
                  <div className="w-full h-12 bg-slate-100 rounded-md" />
                </div>
              ))}
            </div>
          ) : books.length === 0 ? (
            <div className="bg-surface-container-lowest rounded-2xl p-12 text-center border border-dashed border-surface-container-high">
              <span className="material-symbols-outlined text-[48px] text-on-surface-variant/40 mb-2">
                search_off
              </span>
              <h3 className="font-title-md text-title-md text-primary font-bold">Không tìm thấy sách nào</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                Thử thay đổi từ khóa hoặc tắt bộ lọc chỉ hiển thị sách có sẵn.
              </p>
              <button
                onClick={() => {
                  setSearchTerm("");
                  setAvailabilityOnly(false);
                }}
                className="mt-4 px-4 py-2 rounded-xl bg-secondary text-on-secondary font-title-sm text-title-sm cursor-pointer"
              >
                Xóa bộ lọc
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-lg">
              {books.map((book) => {
                const saved = isBookSaved(book.id) || isBookSaved(book.slug);
                const isAvailable = book.availableCopies > 0;
                const isReserving = reservingBookId === book.id;

                return (
                  <div
                    key={book.id}
                    className="group bg-surface-container-lowest rounded-2xl border border-surface-container-high/80 p-5 shadow-xs hover:shadow-md hover:border-secondary/40 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-[11px] font-semibold tracking-wider text-secondary bg-surface-container-low px-2.5 py-1 rounded-md border border-surface-container-high">
                          {book.category}
                        </span>
                        <button
                          onClick={(e) => handleToggleSave(book.id, e)}
                          title={saved ? "Bỏ lưu sách" : "Lưu vào tủ sách cá nhân"}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            saved
                              ? "text-red-500 bg-red-50 hover:bg-red-100"
                              : "text-on-surface-variant hover:text-secondary hover:bg-surface-container"
                          }`}
                        >
                          {saved ? (
                            <BookmarkCheck className="w-5 h-5 text-red-500" />
                          ) : (
                            <Bookmark className="w-5 h-5" />
                          )}
                        </button>
                      </div>

                      <Link href={`/tra-cuu/${book.id}`} className="block group-hover:text-secondary transition-colors">
                        <h3 className="font-headline-sm text-base md:text-lg text-primary font-bold line-clamp-2 leading-snug mb-1.5">
                          {book.title}
                        </h3>
                      </Link>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mb-2">
                        Tác giả: <strong className="text-on-surface">{book.author}</strong> ({book.publishYear || 2024})
                      </p>

                      <p className="font-body-sm text-xs text-on-surface-variant/80 line-clamp-2 mb-3">
                        {book.description}
                      </p>

                      <div className="space-y-1.5 text-xs text-on-surface-variant pt-2 border-t border-surface-container/60 mb-4 font-mono text-[11px]">
                        {book.ddcCode && (
                          <div className="flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-[15px] text-secondary">label</span>
                            <span className="truncate">{book.ddcCode}</span>
                          </div>
                        )}
                        {book.isbn && (
                          <div className="flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-[15px] text-on-surface-variant">qr_code</span>
                            <span className="truncate">ISBN: {book.isbn}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-surface-container flex items-center justify-between gap-2">
                      {isAvailable ? (
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse"></span>
                          <span className="text-xs font-semibold text-[#166534]">
                            Còn {book.availableCopies}/{book.totalCopies} cuốn
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-[#DC2626]"></span>
                          <span className="text-xs font-semibold text-[#991B1B]">
                            Hết bản sao ({book.totalCopies} cuốn)
                          </span>
                        </div>
                      )}

                      <div className="flex items-center gap-1.5">
                        {isAvailable ? (
                          <button
                            type="button"
                            disabled={isReserving}
                            onClick={(e) => handleQuickReserve(book, e)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors flex items-center gap-1 shadow-xs disabled:opacity-50 cursor-pointer"
                          >
                            {isReserving ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <span className="material-symbols-outlined text-[14px]">bolt</span>
                            )}
                            <span>Đặt mượn</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={isReserving}
                            onClick={(e) => handleQuickReserve(book, e)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-white transition-colors flex items-center gap-1 shadow-xs disabled:opacity-50 cursor-pointer"
                          >
                            {isReserving ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <span className="material-symbols-outlined text-[14px]">event_seat</span>
                            )}
                            <span>Đặt trước</span>
                          </button>
                        )}

                        <Link
                          href={`/tra-cuu/${book.id}`}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-surface-container hover:bg-surface-container-high text-primary transition-colors flex items-center gap-0.5"
                        >
                          <span>Chi tiết</span>
                          <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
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
