"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getSavedBookIds } from "@/data/catalog";
import { ReservationItem } from "@/types/library";

export const PatronNavTabs: React.FC = () => {
  const pathname = usePathname();
  const [activeReservationsCount, setActiveReservationsCount] = useState(0);
  const [savedCount, setSavedCount] = useState(0);

  useEffect(() => {
    const updateCounts = () => {
      // 1. Saved books count
      try {
        setSavedCount(getSavedBookIds().length);
      } catch {
        setSavedCount(0);
      }

      // 2. Reservations count from local storage
      try {
        const stored = localStorage.getItem("unilibrary_user_reservations");
        if (stored) {
          const list: ReservationItem[] = JSON.parse(stored);
          const active = list.filter(
            (r) => r.status === "Sẵn sàng nhận" || r.status === "Đang chờ"
          ).length;
          setActiveReservationsCount(active);
        } else {
          setActiveReservationsCount(0);
        }
      } catch {
        setActiveReservationsCount(0);
      }
    };

    updateCounts();

    const handleSavedChange = () => updateCounts();
    window.addEventListener("unilibrary_saved_changed", handleSavedChange);
    window.addEventListener("storage", handleSavedChange);

    return () => {
      window.removeEventListener("unilibrary_saved_changed", handleSavedChange);
      window.removeEventListener("storage", handleSavedChange);
    };
  }, []);

  const navItems = [
    {
      href: "/the-thu-vien",
      label: "Sách đang mượn & Thẻ ID",
      icon: "badge",
      badge: null,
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
      badge: null,
      isActive: pathname === "/the-thu-vien/dat-truoc",
    },
    {
      href: "/the-thu-vien/phi-phat",
      label: "Phí phạt & Khoản nợ",
      icon: "account_balance_wallet",
      // Hiển thị số nợ thật nếu có, ẩn nếu 0 để không báo khống
      badge: null,
      isActive: pathname === "/the-thu-vien/phi-phat",
    },
    {
      href: "/the-thu-vien/da-luu",
      label: savedCount > 0 ? `Sách đã lưu (${savedCount})` : "Sách đã lưu",
      icon: "bookmark",
      badge: null,
      isActive: pathname === "/the-thu-vien/da-luu",
    },
  ];

  return (
    <div className="flex items-center gap-space-xs overflow-x-auto pt-space-xs border-b border-outline-variant/30 scrollbar-none">
      {navItems.map((item) => {
        const activeClass = item.isActive
          ? "text-secondary font-bold border-b-2 border-secondary bg-surface-container-lowest/80 rounded-t-xl shadow-xs"
          : "text-on-surface-variant hover:text-primary transition-colors border-b-2 border-transparent";

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`px-space-md py-2.5 font-title-sm text-title-sm flex items-center gap-1.5 whitespace-nowrap shrink-0 ${activeClass}`}
          >
            <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </div>
  );
};
