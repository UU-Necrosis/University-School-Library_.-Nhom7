"use client";

import React from "react";
import Link from "next/link";
import { ReservationDto } from "@/services/libraryApi";
import { QRCodeDisplay } from "./QRCodeDisplay";
import { CheckCircle2, Clock, MapPin, X, ArrowRight, BookOpen } from "lucide-react";

interface ReservationSuccessModalProps {
  reservation: ReservationDto | null;
  onClose: () => void;
}

export const ReservationSuccessModal: React.FC<ReservationSuccessModalProps> = ({
  reservation,
  onClose,
}) => {
  if (!reservation) return null;

  const isHold = reservation.type === "HOLD_PICKUP";
  const formattedExpiresAt = reservation.expiresAt
    ? new Date(reservation.expiresAt).toLocaleString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 flex items-start justify-between border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isHold ? "bg-emerald-50 text-emerald-600" : "bg-blue-50 text-blue-600"
              }`}
            >
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-lg">
                {isHold ? "Đặt Giữ Chỗ Thành Công" : "Đã Vào Hàng Đợi"}
              </h3>
              <p className="text-xs text-slate-500">
                {isHold ? "Bản sao đã được giữ trong 48 giờ" : "Bạn sẽ được ưu tiên khi có sách trả"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Book Info */}
          {reservation.book && (
            <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
              <BookOpen className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 line-clamp-2">
                  {reservation.book.title}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">{reservation.book.author}</p>
              </div>
            </div>
          )}

          {/* QR Code Section (if HOLD_PICKUP) */}
          {isHold ? (
            <div className="py-2 flex flex-col items-center">
              <QRCodeDisplay
                value={reservation.code}
                size={170}
                label="Đưa mã QR hoặc đọc mã phiếu cho thủ thư tại quầy"
              />

              <div className="mt-4 w-full grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {formattedExpiresAt && (
                  <div className="flex items-center gap-2 p-2.5 bg-amber-50/80 border border-amber-200/60 rounded-lg text-amber-900">
                    <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                    <div>
                      <span className="font-semibold block">Hạn giữ chỗ 48h</span>
                      <span className="text-[11px] text-amber-700">{formattedExpiresAt}</span>
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-2 p-2.5 bg-slate-50 border border-slate-200/60 rounded-lg text-slate-700">
                  <MapPin className="w-4 h-4 text-slate-500 shrink-0" />
                  <div>
                    <span className="font-semibold block">Nơi nhận sách</span>
                    <span className="text-[11px] text-slate-500">
                      {reservation.copy?.shelfLocation || "Quầy Lưu Thông Tầng 1"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl text-center space-y-2">
              <p className="text-xs text-blue-700 font-medium">
                Mã phiếu theo dõi hàng đợi của bạn:
              </p>
              <span className="font-mono text-sm font-bold text-blue-900 bg-white px-3 py-1 rounded border border-blue-200 inline-block">
                {reservation.code}
              </span>
              <p className="text-[11px] text-blue-600">
                Hệ thống sẽ gửi thông báo và chuyển sang trạng thái Sẵn sàng nhận sách ngay khi có bạn đọc hoàn trả.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
          >
            Đóng
          </button>
          <Link
            href="/the-thu-vien/dat-truoc"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-primary hover:bg-primary/90 rounded-xl shadow-sm transition-colors"
          >
            <span>Xem trong Thẻ thư viện</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};
