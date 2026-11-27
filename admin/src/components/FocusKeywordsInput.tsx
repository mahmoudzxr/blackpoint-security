"use client";

import React, { useState } from "react";
import {
  normalizeKeywordList,
  normalizeSingleKeyword,
  serializeKeywords,
} from "@/lib/keywordNormalizer";

interface FocusKeywordsInputProps {
  value: string | string[] | undefined;
  onChange: (serialized: string, tags: string[]) => void;
  label?: string;
  placeholder?: string;
  locale?: string;
  dir?: "ltr" | "rtl";
}

export default function FocusKeywordsInput({
  value,
  onChange,
  label,
  placeholder,
  locale = "en",
}: FocusKeywordsInputProps) {
  const isAr = locale === "ar";
  const tags = normalizeKeywordList(value);
  const [inputValue, setInputValue] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingText, setEditingText] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  const commitInput = (raw: string) => {
    setFeedback(null);
    if (!raw.trim()) return;

    // Support pasting comma-separated values or a single phrase
    const incoming = normalizeKeywordList(raw);
    if (incoming.length === 0) {
      setFeedback(
        isAr
          ? "يرجى إدخال كلمة مفتاحية صالحة تحتوي على حروف أو أرقام."
          : "Please enter a valid keyword containing letters or numbers."
      );
      return;
    }

    const merged = normalizeKeywordList([...tags, ...incoming]);
    if (merged.length === tags.length) {
      setFeedback(
        isAr
          ? "هذه الكلمة المفتاحية مضافة بالفعل."
          : "Duplicate keyword ignored (already added)."
      );
      setInputValue("");
      return;
    }

    onChange(serializeKeywords(merged), merged);
    setInputValue("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commitInput(inputValue);
    } else if (e.key === "Backspace" && !inputValue && tags.length > 0) {
      const next = tags.slice(0, -1);
      onChange(serializeKeywords(next), next);
    }
  };

  const handleRemoveTag = (index: number) => {
    const next = tags.filter((_, idx) => idx !== index);
    onChange(serializeKeywords(next), next);
  };

  const handleStartEdit = (index: number) => {
    setEditingIndex(index);
    setEditingText(tags[index]);
    setFeedback(null);
  };

  const handleSaveEdit = (index: number) => {
    const cleaned = normalizeSingleKeyword(editingText);
    if (!cleaned) {
      // Remove if emptied
      handleRemoveTag(index);
      setEditingIndex(null);
      return;
    }
    const updated = [...tags];
    updated[index] = cleaned;
    const deduped = normalizeKeywordList(updated);
    onChange(serializeKeywords(deduped), deduped);
    setEditingIndex(null);
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
          {label}
        </label>
      )}

      <div className="border border-outline-variant rounded-xl bg-white p-3 space-y-2.5 focus-within:border-primary transition-colors">
        {/* Tags Chips List */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag, idx) =>
              editingIndex === idx ? (
                <div key={idx} className="inline-flex items-center gap-1">
                  <input
                    type="text"
                    autoFocus
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    onBlur={() => handleSaveEdit(idx)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleSaveEdit(idx);
                      } else if (e.key === "Escape") {
                        setEditingIndex(null);
                      }
                    }}
                    className="px-2.5 py-1 text-xs border border-primary rounded-lg bg-secondary text-on-surface focus:outline-none"
                  />
                </div>
              ) : (
                <span
                  key={`${tag}-${idx}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-800 border border-sky-200 hover:border-sky-300 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => handleStartEdit(idx)}
                    title={isAr ? "انقر لتعديل الكلمة" : "Click to edit tag"}
                    className="cursor-pointer hover:underline text-left"
                  >
                    {tag}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(idx)}
                    aria-label={`Remove ${tag}`}
                    className="w-4 h-4 rounded-full hover:bg-sky-200/80 text-sky-700 flex items-center justify-center cursor-pointer font-bold leading-none"
                  >
                    ×
                  </button>
                </span>
              )
            )}
          </div>
        )}

        {/* Input Row + Add Tag Button */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              if (feedback) setFeedback(null);
            }}
            onKeyDown={handleKeyDown}
            placeholder={
              placeholder ||
              (isAr
                ? "اكتب الكلمة المفتاحية واضغط Enter (مثال: بوابات أمنية، ZKTeco)..."
                : "Type keyword & press Enter (e.g. Automatic Barrier, Access Control)...")
            }
            className="flex-1 bg-transparent text-xs text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none py-1.5 px-1"
          />
          <button
            type="button"
            onClick={() => commitInput(inputValue)}
            className="px-3 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold cursor-pointer transition-colors shrink-0 flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-[15px]">add</span>
            {isAr ? "إضافة كلمة" : "Add Tag"}
          </button>
        </div>
      </div>

      <div className="flex justify-between items-center text-[10px] text-on-surface-variant">
        <span>
          {isAr
            ? "اضغط Enter أو زر الإضافة لإدراج الكلمة. انقر على أي كلمة لتعديلها."
            : "Press Enter or click Add Tag. Click any existing tag to edit it inline."}
        </span>
        <span className="font-semibold text-primary">
          {tags.length} {isAr ? "كلمات مضافة" : "keywords"}
        </span>
      </div>

      {feedback && (
        <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
          {feedback}
        </p>
      )}
    </div>
  );
}

