"use client";

import React, { useRef, useState } from "react";
import { adminFetch, API_BASE_URL, STOREFRONT_BASE_URL } from "@/lib/api";

interface ImageUploadFieldProps {
  value: string;
  onChange: (newUrl: string, assetId?: string) => void;
  label?: string;
  helperText?: string;
  aspectClass?: string;
  locale?: string;
  allowUrlInput?: boolean;
}

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/svg+xml",
];
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export function resolveAdminImagePreview(url?: string | null): string {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/uploads")) return `${API_BASE_URL}${url}`;
  return `${STOREFRONT_BASE_URL}${url.startsWith("/") ? url : `/${url}`}`;
}

export default function ImageUploadField({
  value,
  onChange,
  label,
  helperText,
  aspectClass = "aspect-video",
  locale = "en",
  allowUrlInput = true,
}: ImageUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAr = locale === "ar";

  const handleFile = async (file: File) => {
    setError(null);

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError(
        isAr
          ? "صيغة الملف غير مدعومة. يرجى رفع صورة بصيغة JPG أو PNG أو WEBP أو SVG."
          : "Unsupported file format. Please upload JPG, PNG, WEBP, or SVG."
      );
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setError(
        isAr
          ? "حجم الصورة يتجاوز الحد الأقصى المسموح به (10 ميجابايت)."
          : "File size exceeds the 10MB maximum limit."
      );
      return;
    }

    setUploading(true);
    setProgress(25);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const progressTimer = setInterval(() => {
        setProgress((prev) => (prev < 85 ? prev + 15 : prev));
      }, 180);

      const res = await adminFetch(`${API_BASE_URL}/v1/admin/media/upload`, {
        method: "POST",
        body: formData,
      });

      clearInterval(progressTimer);
      setProgress(100);

      if (res.ok) {
        const body = await res.json();
        const data = body.data ?? body;
        const uploadedUrl = data.publicUrl || data.url || "";
        onChange(uploadedUrl, data.id);
      } else {
        const errData = await res.json().catch(() => ({}));
        setError(
          errData?.message ||
            (isAr ? "فشل رفع الصورة إلى الخادم." : "Failed to upload image.")
        );
      }
    } catch {
      setError(
        isAr
          ? "تعذر الاتصال بالخادم أثناء رفع الصورة."
          : "Network error while uploading image."
      );
    } finally {
      setTimeout(() => {
        setUploading(false);
        setProgress(0);
      }, 250);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const previewSrc = resolveAdminImagePreview(value);

  return (
    <div className="space-y-2.5">
      {label && (
        <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
          {label}
        </label>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,.svg,image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
          e.target.value = "";
        }}
      />

      {value ? (
        <div className="border border-outline-variant rounded-xl bg-white p-3 space-y-3 shadow-xs">
          <div
            className={`relative w-full ${aspectClass} max-h-56 rounded-lg overflow-hidden bg-secondary border border-outline-variant flex items-center justify-center`}
          >
            <img
              src={previewSrc}
              alt={label || "Uploaded preview"}
              className="max-h-52 w-auto max-w-full object-contain"
            />
            {uploading && (
              <div className="absolute inset-0 bg-white/80 flex flex-col items-center justify-center gap-2">
                <div className="w-36 h-2 bg-secondary rounded-full overflow-hidden border border-outline-variant">
                  <div
                    className="h-full bg-primary transition-all duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <span className="text-[11px] font-semibold text-primary">
                  {isAr ? "جاري الرفع..." : `Uploading... ${progress}%`}
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className="text-[11px] font-mono text-on-surface-variant truncate max-w-[240px]"
              dir="ltr"
            >
              {value}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="px-3 py-1.5 rounded-lg border border-outline-variant bg-secondary hover:bg-secondary-hover text-on-surface text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-[15px]">
                  sync
                </span>
                {isAr ? "استبدال الصورة" : "Replace Image"}
              </button>
              <button
                type="button"
                onClick={() => onChange("", undefined)}
                disabled={uploading}
                className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-[15px]">
                  delete
                </span>
                {isAr ? "حذف" : "Remove"}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
            dragOver
              ? "border-primary bg-sky-50/70"
              : "border-outline-variant bg-secondary/50 hover:border-primary/60 hover:bg-secondary"
          }`}
        >
          <span className="material-symbols-outlined text-3xl text-primary mb-2 block">
            cloud_upload
          </span>
          <p className="text-xs font-semibold text-on-surface">
            {uploading
              ? isAr
                ? "جاري رفع الصورة..."
                : `Uploading (${progress}%)...`
              : isAr
                ? "اسحب وأفلت الصورة هنا أو انقر لاختيار ملف"
                : "Drag and drop an image here, or click to browse"}
          </p>
          <p className="text-[11px] text-on-surface-variant mt-1">
            {helperText ||
              (isAr
                ? "الصيغ المدعومة: JPG, PNG, WEBP, SVG (الحد الأقصى 10MB)"
                : "Supports JPG, PNG, WEBP, SVG (Max 10MB)")}
          </p>
          {uploading && (
            <div className="w-48 mx-auto mt-3 h-1.5 bg-white rounded-full overflow-hidden border border-outline-variant">
              <div
                className="h-full bg-primary transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </div>
      )}

      {allowUrlInput && (
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={
              isAr
                ? "أو الصق رابط الصورة مباشرة (/uploads/...)"
                : "Or paste image URL / path (/uploads/...)"
            }
            className="w-full bg-white border border-outline-variant rounded-lg px-3 py-2 text-xs text-on-surface focus:border-primary focus:outline-none font-mono"
            dir="ltr"
          />
        </div>
      )}

      {error && (
        <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {error}
        </p>
      )}
    </div>
  );
}

