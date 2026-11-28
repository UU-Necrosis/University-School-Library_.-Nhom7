"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Breadcrumb } from "@/components/ui";
import { getSavedBookIds, toggleSavedBook } from "@/data/catalog";
import { getBooksApi, BookDto } from "@/services/libraryApi";
import { PatronGuard } from "@/components/layout/PatronGuard";
import { PatronNavTabs } from "@/components/layout/PatronNavTabs";
import { Bookmark, BookmarkX, BookOpen, Loader2 } from "lucide-react";

export default function SavedBooksPage() {
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [books, setBooks] = useState<BookDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const loadSaved = () => {
    setSavedIds(getSavedBookIds());
  };

  useEffect(() => {
    loadSaved();
    const handleSavedChange = () => loadSaved();
    window.addEventListener("unilibrary_saved_changed", handleSavedChange);
    return () => window.removeEventListener("unilibrary_saved_changed", handleSavedChange);
  }, []);

  useEffect(() => {
    const fetchAllBooks = async () => {
      try {
        setLoading(true);
        const res = await getBooksApi();
        setBooks(res.data || []);
      } catch (err) {
        console.error("Lỗi khi tải sách:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAllBooks();
  }, []);

  const handleRemove = (id: string, title: string) => {
    toggleSavedBook(id);
    loadSaved();
    setToastMessage(`Đã xóa cuốn "${title}" khỏi danh sách sách đã lưu.`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Filter against real DB books
  const savedBooks = books.filter(
    (b) => savedIds.includes(b.id) || savedIds.includes(b.slug)
  );

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Header />

      <main className="w-full pt-32 flex-1 pb-space-xl">
        <PatronGuard pageTitle="Sách Đã Lưu">
          {/* Banner Section */}
          <section className="bg-surface-container-low border-b border-outline-variant/30 py-space-xl px-space-md lg:px-margin">
            <div className="max-w-7xl mx-auto flex flex-col gap-space-md">
              <Breadcrumb
                items={[
                  { label: "Trang chủ", href: "/", icon: "home" },
                  { label: "Thẻ thư viện & Độc giả", href: "/the-thu-vien" },
                  { label: "Sách đã lưu cá nhân" },
                ]}
              />

              <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md">
                <div className="flex flex-col gap-space-xs max-w-3xl">
                  <span className="font-label-md text-label-md text-secondary uppercase tracking-wider font-semibold">
                    Tủ Sách Cá Nhân & Tài Liệu Đánh Dấu
                  </span>
                  <h1 className="font-headline-lg text-headline-lg text-primary font-bold tracking-tight">
                    Danh Sách Sách Đã Lưu ({savedBooks.length})
                  </h1>
                  <p className="font-body-md text-body-md text-on-surface-variant">
                    Nơi tập hợp các tài liệu học thuật, giáo trình nghiên cứu mà bạn đã đánh dấu để tiện tra cứu và mượn lại sau này.
                  </p>
                </div>

                <Link
                  href="/danh-muc"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-primary font-title-sm text-title-sm transition-colors shrink-0"
                >
                  <span className="material-symbols-outlined text-[18px]">search</span>
                  <span>Khám phá thêm sách</span>
                </Link>
              </div>

              {/* Sub-Navigation Tabs */}
              <PatronNavTabs />
            </div>
          </section>

          {/* Toast Message */}
          {toastMessage && (
            <div className="max-w-7xl mx-auto px-space-md lg:px-margin mt-4">
              <div className="p-3.5 bg-blue-50 border border-blue-200 text-blue-800 rounded-xl text-sm font-medium flex items-center justify-between shadow-sm">
                <span>{toastMessage}</span>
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
          <div className="max-w-7xl mx-auto px-space-md lg:px-margin mt-space-lg">
            {loading ? (
              <div className="flex justify-center items-center py-12 text-slate-500 gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Đang tải tủ sách cá nhân...</span>
              </div>
            ) : savedBooks.length === 0 ? (
              <div className="bg-surface-container-lowest rounded-2xl p-12 text-center border border-dashed border-surface-container-high">
                <Bookmark className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                <h3 className="font-title-md text-title-md text-primary font-bold">
                  Tủ sách cá nhân đang trống
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 max-w-md mx-auto">
                  Bạn chưa lưu cuốn sách nào. Hãy bấm biểu tượng Bookmark trên các trang tra cứu để đưa tài liệu vào danh sách này.
                </p>
                <Link
                  href="/danh-muc"
                  className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-secondary text-on-secondary font-title-sm text-title-sm shadow-sm"
                >
                  <span className="material-symbols-outlined text-[18px]">auto_stories</span>
                  <span>Xem danh mục sách</span>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-lg">
                {savedBooks.map((book) => (
                  <div
                    key={book.id}
                    className="bg-surface-container-lowest rounded-2xl border border-surface-container-high p-5 shadow-xs flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-[11px] font-semibold text-secondary bg-surface-container-low px-2 py-0.5 rounded">
                          {book.category}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemove(book.id, book.title)}
                          title="Bỏ lưu sách này"
                          className="text-red-500 hover:text-red-700 p-1"
                        >
                          <BookmarkX className="w-4 h-4" />
                        </button>
                      </div>

                      <Link href={`/tra-cuu/${book.id}`} className="block hover:text-primary transition-colors">
                        <h3 className="font-bold text-slate-900 text-base line-clamp-2 leading-snug">
                          {book.title}
                        </h3>
                      </Link>
                      <p className="text-xs text-slate-500 mt-1">Tác giả: {book.author}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs font-semibold text-emerald-700">
                        {book.availableCopies > 0 ? `Còn ${book.availableCopies} cuốn` : "Đã mượn hết"}
                      </span>
                      <Link
                        href={`/tra-cuu/${book.id}`}
                        className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
                      >
                        <span>Chi tiết</span>
                        <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </PatronGuard>
      </main>

      <Footer />
    </div>
  );
}
