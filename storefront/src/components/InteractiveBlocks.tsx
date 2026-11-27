"use client";

import React, { useState } from "react";

interface FAQItem {
  question: string;
  answer: string;
}

export function FaqAccordion({ items }: { items: FAQItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <div className="space-y-4 max-w-3xl mx-auto my-8">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={idx}
            className="border border-[#E2E8F0] bg-white rounded-xl overflow-hidden transition-all"
          >
            <button
              onClick={() => toggle(idx)}
              aria-expanded={isOpen}
              className="w-full px-6 py-4 flex justify-between items-center text-left font-headline font-bold text-sm text-[#172033] hover:text-[#0284C7] transition-colors cursor-pointer"
            >
              <span>{item.question}</span>
              <span
                className={`material-symbols-outlined transition-transform duration-200 text-[#0284C7] ${
                  isOpen ? "rotate-180" : ""
                }`}
              >
                keyboard_arrow_down
              </span>
            </button>
            <div
              className={`transition-all duration-300 ease-in-out ${
                isOpen
                  ? "max-h-[300px] border-t border-[#E2E8F0] py-4 px-6 bg-[#F8FAFC]"
                  : "max-h-0 overflow-hidden"
              }`}
            >
              <p className="text-xs text-[#475569] leading-relaxed font-body">{item.answer}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ContactFormEmbed({ title }: { title: string; formId?: string }) {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "contact",
          name,
          email,
          message,
        }),
      });
      setSubmitted(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-xl mx-auto my-8 p-8 border border-[#BBF7D0] bg-[#F0FDF4] text-center rounded-2xl">
        <span className="material-symbols-outlined text-4xl text-[#16A34A] mb-2">check_circle</span>
        <h3 className="font-headline font-bold text-base text-[#172033]">Message Received!</h3>
        <p className="text-xs text-[#475569] mt-2">
          Thank you for contacting Black Point Security. Our team will contact you shortly.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto my-8 p-8 border border-[#E2E8F0] bg-[#F8FAFC] rounded-2xl">
      <h3 className="font-headline font-bold text-lg text-[#172033] mb-6 text-center">
        {title || "Get in Touch"}
      </h3>
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div>
          <label
            htmlFor="contact-name"
            className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] mb-1"
          >
            Full Name
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Ahmed Ali"
            className="w-full bg-white border border-[#E2E8F0] rounded-lg px-4 py-2.5 text-xs text-[#172033] focus:border-[#0284C7] focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="contact-email"
            className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] mb-1"
          >
            Email Address
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. ahmed@example.com"
            className="w-full bg-white border border-[#E2E8F0] rounded-lg px-4 py-2.5 text-xs text-[#172033] focus:border-[#0284C7] focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="contact-message"
            className="block text-[10px] font-bold uppercase tracking-wider text-[#64748B] mb-1"
          >
            How can we help you?
          </label>
          <textarea
            id="contact-message"
            required
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe your security requirements..."
            className="w-full bg-white border border-[#E2E8F0] rounded-lg px-4 py-2.5 text-xs text-[#172033] focus:border-[#0284C7] focus:outline-none resize-y"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold py-3 px-4 rounded-lg transition-colors cursor-pointer text-center"
        >
          {loading ? "Sending..." : "Submit Inquiry"}
        </button>
      </form>
    </div>
  );
}
