"use client";

import React, { useState } from "react";
import { resolveStorefrontMediaUrl } from "@/lib/api";

interface ProductImageGalleryProps {
  imageUrls: string[];
  productName: string;
  hasSalePrice: boolean;
}

export default function ProductImageGallery({
  imageUrls,
  productName,
  hasSalePrice,
}: ProductImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });

  const resolvedUrls = (imageUrls || []).map((u) => resolveStorefrontMediaUrl(u)).filter(Boolean);

  if (resolvedUrls.length === 0) {
    return (
      <div className="space-y-4">
        <div className="relative aspect-square rounded-3xl overflow-hidden bg-secondary border border-outline-variant flex items-center justify-center p-8">
          <span className="material-symbols-outlined text-8xl text-on-surface-variant/40">
            inventory_2
          </span>
          {hasSalePrice && (
            <span className="absolute top-6 left-6 px-3 py-1 bg-red-600 text-white text-xs font-bold rounded-lg uppercase tracking-wider">
              Sale
            </span>
          )}
        </div>
      </div>
    );
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x, y });
  };

  return (
    <div className="space-y-4">
      <div
        onMouseEnter={() => setZoomed(true)}
        onMouseLeave={() => setZoomed(false)}
        onMouseMove={handleMouseMove}
        onClick={() => setZoomed(!zoomed)}
        className="relative aspect-square rounded-3xl overflow-hidden bg-white border border-outline-variant shadow-xs flex items-center justify-center p-8 cursor-zoom-in"
      >
        <img
          src={resolvedUrls[activeIndex]}
          alt={`${productName} - Image ${activeIndex + 1}`}
          style={
            zoomed
              ? {
                  transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                  transform: "scale(1.65)",
                }
              : undefined
          }
          className="max-w-full max-h-full object-contain transition-transform duration-200"
        />
        {hasSalePrice && (
          <span className="absolute top-6 left-6 px-3 py-1 bg-primary text-white text-xs font-bold rounded-full uppercase tracking-wider shadow-xs">
            Sale
          </span>
        )}
        <span className="absolute bottom-4 right-4 px-2.5 py-1 rounded-full bg-secondary/90 border border-outline-variant text-[10px] font-semibold text-on-surface-variant flex items-center gap-1 pointer-events-none">
          <span className="material-symbols-outlined text-xs">zoom_in</span>
          Hover to Zoom
        </span>
      </div>

      {resolvedUrls.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {resolvedUrls.map((url, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`relative flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 bg-white p-1.5 transition-all cursor-pointer ${
                activeIndex === idx
                  ? "border-primary shadow-sm scale-105"
                  : "border-outline-variant opacity-70 hover:opacity-100 hover:border-primary/50"
              }`}
            >
              <img
                src={url}
                alt={`Thumbnail ${idx + 1}`}
                className="w-full h-full object-contain"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
