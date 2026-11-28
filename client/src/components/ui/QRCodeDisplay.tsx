"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy } from "lucide-react";

interface QRCodeDisplayProps {
  value: string;
  size?: number;
  className?: string;
  label?: string;
  showCopy?: boolean;
}

export const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({
  value,
  size = 180,
  className = "",
  label,
  showCopy = true,
}) => {
  const [dataUrl, setDataUrl] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (!value) return;
    let isMounted = true;
    QRCode.toDataURL(
      value,
      {
        width: size * 2, // 2x for Retina sharpness
        margin: 1,
        color: {
          dark: "#0f172a",
          light: "#ffffff",
        },
      },
      (err, url) => {
        if (!err && isMounted && url) {
          setDataUrl(url);
        }
      }
    );
    return () => {
      isMounted = false;
    };
  }, [value, size]);

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`flex flex-col items-center text-center ${className}`}>
      <div className="p-3 bg-white border border-slate-200 rounded-xl shadow-sm inline-block">
        {dataUrl ? (
          <img
            src={dataUrl}
            alt={`Mã QR ${value}`}
            style={{ width: size, height: size }}
            className="block rounded-lg mx-auto"
          />
        ) : (
          <div
            style={{ width: size, height: size }}
            className="bg-slate-100 animate-pulse rounded-lg flex items-center justify-center text-xs text-slate-400"
          >
            Đang tạo mã QR...
          </div>
        )}
      </div>

      {label && <p className="mt-2 text-xs text-slate-500 font-medium">{label}</p>}

      {showCopy && (
        <button
          type="button"
          onClick={handleCopy}
          className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-mono rounded-md transition-colors"
          title="Bấm để sao chép mã"
        >
          <span>{value}</span>
          {copied ? (
            <Check className="w-3.5 h-3.5 text-emerald-600" />
          ) : (
            <Copy className="w-3.5 h-3.5 text-slate-400" />
          )}
        </button>
      )}
    </div>
  );
};
