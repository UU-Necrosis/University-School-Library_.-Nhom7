"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getSavedBookIds } from "@/data/catalog";
import { getMyReservationsApi, getMyLoansApi, getMyFinesApi } from "@/services/libraryApi";

export const PatronNavTabs: React.FC = () => {
  const pathname = usePathname();
  const [activeReservationsCount, setActiveReservationsCount] = useState(0);
  const [activeLoansCount, setActiveLoansCount] = useState(0);
  const [unpaidFinesCount, setUnpaidFinesCount] = useState(0);
  const [savedCount, setSavedCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchCounts = async () => {
      // 1. Saved books
      try {
        setSavedCount(getSavedBookIds().length);
      } catch {
        setSavedCount(0);
      }

      // 2. Active reservations from API
      try {
        const res = await getMyReservationsApi();
        if (isMounted && res.data) {
          const active = res.data.filter(
            (r) => r.status === "PENDING" || r.status === "READY"
          ).length;
          setActiveReservationsCount(active);
        }
      } catch {
        // ignore if not logged in
      }

      // 3. Active loans from API
      try {
        const loansRes = await getMyLoansApi("ACTIVE");
        if (isMounted && loansRes.data) {
          setActiveLoansCount(loansRes.data.length);
        }
      } catch {
        // ignore
      }

      // 4. Unpaid fines from API
      try {
        const finesRes = await getMyFinesApi();
        if (isMounted && finesRes.data) {
          const unpaid = finesRes.data.fines.filter((f) => f.status === "UNPAID").length;
          setUnpaidFinesCount(unpaid);
        }
      } catch {
        // ignore
      }
    };

    fetchCounts();

    const handleSavedChange = () => fetchCounts();
    window.addEventListener("unilibrary_saved_changed", handleSavedChange);
    window.addEventListener("storage", handleSavedChange);

    return () => {
      isMounted = false;
      window.removeEventListener("unilibrary_saved_changed", handleSavedChange);
      window.removeEventListener("storage", handleSavedChange);
    };
  }, []);

  const navItems = [
    {
      href: "/the-thu-vien",
      label: activeLoansCount > 0 ? `Sách đang mượn (${activeLoansCount})` : "Sách đang mượn & Thẻ ID",
      icon: "badge",
      badge: activeLoansCount > 0 ? activeLoansCount : null,
      isActive: pathname === "/the-thu-vien",
    },
    {
      href: "/the-thu-vien/lich-su",
      label: "Lịch sử mượn trả",
      icon: "history",
      badge: null,
      isActive: pathname === "/the-thu-vien/lich-su",
    },
    {
      href: "/the-thu-vien/dat-truoc",
      label: activeReservationsCount > 0 ? `Sách đặt trước (${activeReservationsCount})` : "Sách đặt trước",
      icon: "event_seat",
      badge: activeReservationsCount > 0 ? activeReservationsCount : null,
      isActive: pathname === "/the-thu-vien/dat-truoc",
    },
    {
      href: "/the-thu-vien/phi-phat",
      label: unpaidFinesCount > 0 ? `Phí phạt (${unpaidFinesCount})` : "Phí phạt & Khoản nợ",
      icon: "account_balance_wallet",
      badge: unpaidFinesCount > 0 ? unpaidFinesCount : null,
      isActive: pathname === "/the-thu-vien/phi-phat",
    },
    {
      href: "/the-thu-vien/da-luu",
      label: savedCount > 0 ? `Sách đã lưu (${savedCount})` : "Sách đã lưu",
      icon: "bookmark",
      badge: savedCount > 0 ? savedCount : null,
      isActive: pathname === "/the-thu-vien/da-luu",
    },
  ];

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 mt-4 border-b border-outline-variant/30 no-scrollbar">
      {navItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
            item.isActive
              ? "bg-primary text-white shadow-sm"
              : "bg-surface-container-lowest text-slate-600 hover:bg-surface-container border border-slate-200"
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
          <span>{item.label}</span>
          {item.badge && (
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                item.isActive ? "bg-white/20 text-white" : "bg-primary/10 text-primary"
              }`}
            >
              {item.badge}
            </span>
          )}
        </Link>
      ))}
    </div>
  );
};
