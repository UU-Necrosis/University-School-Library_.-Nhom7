"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Breadcrumb } from "@/components/ui";
import { CATEGORIES, toggleSavedBook, isBookSaved } from "@/data/catalog";
import { getBooksApi, createReservationApi, BookDto, ReservationDto } from "@/services/libraryApi";
import { useAuth } from "@/context/AuthContext";
import { ReservationSuccessModal } from "@/components/ui/ReservationSuccessModal";
import { Bookmark, BookmarkCheck, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

function CatalogContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { authStatus } = useAuth();
  const queryQ = searchParams?.get("q") || "";

  const [books, setBooks] = useState<BookDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState(queryQ);
  const [availabilityFilter, setAvailabilityFilter] = useState<"all" | "available" | "unavailable">("all");
  const [, setRerender] = useState(0);

  // Reservation action state
  const [reservingBookId, setReservingBookId] = useState<string | null>(null);
  const [successReservation, setSuccessReservation] = useState<ReservationDto | null>(null);
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);

  const categoryBarRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Fetch real books from Backend API
  const fetchBooks = async () => {
    try {
      setLoading(true);
      const res = await getBooksApi({
        q: searchTerm.trim() || undefined,
        category: selectedCategory === "all" ? undefined : selectedCategory,
        availability: availabilityFilter,
      });
      setBooks(res.data || []);
    } catch (err: any) {
      console.error("Lỗi khi tải danh mục sách:", err);
      setToastMessage({
        type: "error",
        text: err.message || "Không thể tải danh mục sách từ máy chủ",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [selectedCategory, availabilityFilter]);

  // Sync state if query param changes
  useEffect(() => {
    if (queryQ !== searchTerm) {
      setSearchTerm(queryQ);
    }
  }, [queryQ]);

  // Debounce search term changes
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBooks();
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const checkScroll = () => {
    if (categoryBarRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = categoryBarRef.current;
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
    }
  };

  useEffect(() => {
    checkScroll();
    const el = categoryBarRef.current;
    if (el) {
      el.addEventListener("scroll", checkScroll);
      window.addEventListener("resize", checkScroll);
      return () => {
        el.removeEventListener("scroll", checkScroll);
        window.removeEventListener("resize", checkScroll);
      };
    }
  }, []);

  const handleScroll = (direction: "left" | "right") => {
    if (categoryBarRef.current) {
      categoryBarRef.current.scrollBy({
        left: direction === "left" ? -280 : 280,
        behavior: "smooth",
      });
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    const params = new URLSearchParams(window.location.search);
    if (value.trim()) {
      params.set("q", value.trim());
    } else {
      params.delete("q");
    }
    const newQuery = params.toString();
    const newUrl = newQuery ? `/danh-muc?${newQuery}` : "/danh-muc";
    window.history.replaceState(null, "", newUrl);
  };

  const handleToggleSave = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    toggleSavedBook(id);
    setRerender((v) => v + 1);
  };

  // Đặt mượn nhanh 48h / Đặt trước
  const handleQuickReserve = async (book: BookDto, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (authStatus !== "authenticated") {
      setToastMessage({
        type: "info",
        text: "Vui lòng đăng nhập để thực hiện đặt mượn sách",
      });
      setTimeout(() => {
        router.push(`/login?redirect=/danh-muc`);
      }, 1200);
      return;
    }

    try {
      setReservingBookId(book.id);
      const res = await createReservationApi(book.id);
      if (res && res.data) {
        // Cập nhật số bản sao ngay lập tức trên UI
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
    <>
      {/* Banner Section */}
      <section className="bg-surface-container-low border-b border-outline-variant/30 py-space-xl px-space-md lg:px-margin">
        <div className="max-w-7xl mx-auto flex flex-col gap-space-md">
          <Breadcrumb
            items={[
              { label: "Trang chủ", href: "/", icon: "home" },
              { label: "Danh mục sách & Thể loại" },
            ]}
          />

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md">
            <div className="flex flex-col gap-space-xs max-w-3xl">
              <span className="font-label-md text-label-md text-secondary uppercase tracking-wider font-semibold">
                Phân loại Thập phân Dewey (DDC) & Kho Tri Thức
              </span>
              <h1 className="font-headline-lg text-headline-lg text-primary font-bold tracking-tight">
                Danh Mục Sách Theo Thể Loại
              </h1>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Khám phá toàn bộ nguồn tài liệu được biên mục chuẩn viện trường: Kinh tế, Công nghệ, Khoa học nghiên cứu, Văn học và Truyện tranh graphic novels.
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm text-on-surface-variant bg-surface-container-lowest px-3 py-2 rounded-xl border border-surface-container-high shrink-0">
              <span className="material-symbols-outlined text-secondary text-[20px]">auto_stories</span>
              <span>Tổng số: <strong className="text-primary font-bold">{books.length}</strong> đầu sách</span>
            </div>
          </div>
        </div>
      </section>

      {/* Toast Notification */}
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

      {/* Categories Bar & Search Filter */}
      <div className="max-w-7xl mx-auto px-space-md lg:px-margin mt-space-lg">
        {/* Category Chips Bar with Gradient and Horizontal Scroll Navigation */}
        <div className="relative group mb-space-lg">
          {/* Left Scroll Button */}
          {canScrollLeft && (
            <button
              type="button"
              onClick={() => handleScroll("left")}
              aria-label="Cuộn sang trái"
              className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-surface-container-lowest hover:bg-surface-container shadow-md border border-surface-container-high items-center justify-center text-primary transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">chevron_left</span>
            </button>
          )}

          {/* Left Gradient Fade */}
          {canScrollLeft && (
            <div className="absolute left-0 top-0 bottom-2 w-12 bg-gradient-to-r from-surface to-transparent pointer-events-none z-10 hidden sm:block" />
          )}

          {/* Category Chips Scroll Area */}
          <div
            ref={categoryBarRef}
            className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-surface-container/60 scroll-smooth no-scrollbar"
          >
            <button
              onClick={() => setSelectedCategory("all")}
              className={`px-4 py-2 rounded-xl font-title-sm text-title-sm whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                selectedCategory === "all"
                  ? "bg-primary text-on-primary font-bold shadow-sm"
                  : "bg-surface-container-lowest text-on-surface hover:bg-surface-container border border-surface-container-high"
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">category</span>
              <span>Tất cả thể loại</span>
            </button>

            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.slug;
              return (
                <button
                  key={cat.slug}
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`px-4 py-2 rounded-xl font-title-sm text-title-sm whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                    isSelected
                      ? "bg-secondary text-on-secondary font-bold shadow-sm"
                      : "bg-surface-container-lowest text-on-surface hover:bg-surface-container border border-surface-container-high"
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">{cat.icon}</span>
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>

          {/* Right Gradient Fade */}
          {canScrollRight && (
            <div className="absolute right-0 top-0 bottom-2 w-16 bg-gradient-to-l from-surface to-transparent pointer-events-none z-10 hidden sm:block" />
          )}

          {/* Right Scroll Button */}
          {canScrollRight && (
            <button
              type="button"
              onClick={() => handleScroll("right")}
              aria-label="Cuộn sang phải"
              className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-surface-container-lowest hover:bg-surface-container shadow-md border border-surface-container-high items-center justify-center text-primary transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">chevron_right</span>
            </button>
          )}
        </div>

        {/* Unified Search Input & Status Filter */}
        <div className="bg-surface-container-lowest rounded-2xl p-4 border border-surface-container-high shadow-sm mb-space-lg flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:max-w-md">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
              search
            </span>
            <input
              id="catalog-search"
              name="catalogSearch"
              aria-label="Tìm kiếm trong danh mục sách"
              type="text"
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Tìm nhan đề, tác giả, ISBN hoặc DDC..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-surface-container-high bg-surface-container-low/50 text-body-md focus:outline-none focus:ring-2 focus:ring-secondary/40 focus:bg-surface-container-lowest"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => handleSearchChange("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary p-1 cursor-pointer"
                aria-label="Xóa từ khóa tìm kiếm"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto justify-end">
            <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider shrink-0">
              Tình trạng:
            </span>
            <button
              onClick={() => setAvailabilityFilter("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                availabilityFilter === "all"
                  ? "bg-primary text-on-primary"
                  : "bg-surface-container text-on-surface hover:bg-surface-container-high"
              }`}
            >
              Tất cả
            </button>
            <button
              onClick={() => setAvailabilityFilter("available")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer ${
                availabilityFilter === "available"
                  ? "bg-[#166534] text-white"
                  : "bg-[#DCFCE7] text-[#166534] hover:bg-green-200"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
              Có sẵn trên kệ
            </button>
            <button
              onClick={() => setAvailabilityFilter("unavailable")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1 cursor-pointer ${
                availabilityFilter === "unavailable"
                  ? "bg-[#92400E] text-white"
                  : "bg-[#FEF3C7] text-[#92400E] hover:bg-amber-200"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
              Hết sách sẵn / Đặt trước
            </button>
          </div>
        </div>

        {/* Loading Skeleton */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-lg">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-surface-container-lowest rounded-2xl border border-surface-container-high p-5 space-y-4 animate-pulse"
              >
                <div className="flex justify-between items-center">
                  <div className="w-24 h-5 bg-slate-200 rounded-md" />
                  <div className="w-6 h-6 bg-slate-200 rounded-md" />
                </div>
                <div className="w-3/4 h-6 bg-slate-200 rounded-md" />
                <div className="w-1/2 h-4 bg-slate-200 rounded-md" />
                <div className="w-full h-12 bg-slate-100 rounded-md" />
                <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                  <div className="w-20 h-4 bg-slate-200 rounded-md" />
                  <div className="w-24 h-8 bg-slate-200 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : books.length === 0 ? (
          <div className="bg-surface-container-lowest rounded-2xl p-12 text-center border border-dashed border-surface-container-high">
            <span className="material-symbols-outlined text-[48px] text-on-surface-variant/40 mb-2">
              menu_book
            </span>
            <h3 className="font-title-md text-title-md text-primary font-bold">Không tìm thấy sách phù hợp</h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
              Vui lòng thử đổi từ khóa tìm kiếm hoặc chọn thể loại khác.
            </p>
            <button
              onClick={() => {
                setSelectedCategory("all");
                handleSearchChange("");
                setAvailabilityFilter("all");
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-secondary text-on-secondary font-title-sm text-title-sm cursor-pointer"
            >
              Xem tất cả sách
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
                    {/* Top Info & Category Badge */}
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

                    {/* Title & Author */}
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

                    {/* Metadata Chips */}
                    <div className="space-y-1.5 text-xs text-on-surface-variant pt-2 border-t border-surface-container/60 mb-4">
                      {book.ddcCode && (
                        <div className="flex items-center gap-1.5 font-mono text-[11px]">
                          <span className="material-symbols-outlined text-[15px] text-secondary">label</span>
                          <span className="truncate">{book.ddcCode}</span>
                        </div>
                      )}
                      {book.isbn && (
                        <div className="flex items-center gap-1.5 font-mono text-[11px]">
                          <span className="material-symbols-outlined text-[15px] text-on-surface-variant">qr_code</span>
                          <span className="truncate">ISBN: {book.isbn}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Footer Actions & Availability */}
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
                      {/* Nút Đặt mượn nhanh / Đặt trước trực tiếp trên thẻ */}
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

      {/* Modal Phiếu Giữ Chỗ Thành Công (Mã + QR 48h) */}
      <ReservationSuccessModal
        reservation={successReservation}
        onClose={() => setSuccessReservation(null)}
      />
    </>
  );
}

export default function BookCategoriesIndexPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Header />

      <main className="w-full pt-32 flex-1 pb-space-xl">
        <Suspense fallback={
          <div className="max-w-7xl mx-auto p-12 text-center text-on-surface-variant animate-pulse">
            Đang tải danh mục sách...
          </div>
        }>
          <CatalogContent />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
