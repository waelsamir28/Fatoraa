"use client";

import { SlidersHorizontal, RotateCcw, X } from "lucide-react";

export interface SalesUiCustom {
  fontScale: number; // 90..130
  rowHeight: "compact" | "normal" | "relaxed";
  dueBg: string;
  remainBg: string;
  paidBg: string;
  totalBg: string;
}

export const DEFAULT_SALES_UI: SalesUiCustom = {
  fontScale: 100,
  rowHeight: "normal",
  dueBg: "#005a9e",
  remainBg: "#fde8e8",
  paidBg: "#107c10",
  totalBg: "#e0f2fe",
};

export const SALES_UI_KEY = "fatora.sales.ui.v1";

export function loadSalesUi(): SalesUiCustom {
  if (typeof window === "undefined") return DEFAULT_SALES_UI;
  try {
    const raw = localStorage.getItem(SALES_UI_KEY);
    if (!raw) return DEFAULT_SALES_UI;
    return { ...DEFAULT_SALES_UI, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SALES_UI;
  }
}

export function saveSalesUi(v: SalesUiCustom) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SALES_UI_KEY, JSON.stringify(v));
  } catch {
    /* ignore */
  }
}

export function SalesCustomizeModal({
  value,
  onChange,
  onClose,
}: {
  value: SalesUiCustom;
  onChange: (next: SalesUiCustom) => void;
  onClose: () => void;
}) {
  const patch = (p: Partial<SalesUiCustom>) => {
    const next = { ...value, ...p };
    onChange(next);
    saveSalesUi(next);
  };

  return (
    <div dir="rtl" className="fixed inset-0 z-[150] flex items-center justify-center bg-[#081a2b]/60 p-4" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-[460px] max-w-[95vw] overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-2xl"
      >
        <div className="flex h-11 items-center justify-between bg-[#0f2942] px-4 text-white">
          <div className="flex items-center gap-2 text-[14px] font-black">
            <SlidersHorizontal className="h-4 w-4 text-amber-400" />
            <span>التحكم الكامل في شاشة المبيعات</span>
          </div>
          <button type="button" onClick={onClose} className="rounded p-1 hover:bg-white/15">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-4 text-[12.5px] font-bold text-slate-700">
          {/* حجم الخط */}
          <div>
            <div className="mb-1 flex items-center justify-between">
              <span>حجم الخط العام</span>
              <span className="num font-black text-[#0067c0]">{value.fontScale}%</span>
            </div>
            <input
              type="range"
              min={90}
              max={130}
              step={5}
              value={value.fontScale}
              onChange={(e) => patch({ fontScale: Number(e.target.value) })}
              className="w-full accent-[#0067c0]"
            />
          </div>

          {/* حجم صفوف الجدول */}
          <div>
            <div className="mb-1.5">حجم صفوف الجدول</div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ["compact", "مضغوط"],
                  ["normal", "متوسط"],
                  ["relaxed", "واسع"],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => patch({ rowHeight: k })}
                  className={`rounded-lg border py-1.5 font-black transition ${
                    value.rowHeight === k ? "border-[#0067c0] bg-[#eaf2fc] text-[#0067c0]" : "border-slate-300 bg-white"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {/* ألوان الخانات */}
          <div>
            <div className="mb-1.5">ألوان خانات المبالغ</div>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["dueBg", "المطلوب دفعه"],
                  ["remainBg", "المتبقي"],
                  ["paidBg", "المدفوع"],
                  ["totalBg", "إجمالي الأصناف"],
                ] as const
              ).map(([k, lbl]) => (
                <label key={k} className="flex items-center justify-between rounded-lg border border-slate-200 px-2.5 py-1.5">
                  <span>{lbl}</span>
                  <input
                    type="color"
                    value={value[k]}
                    onChange={(e) => patch({ [k]: e.target.value })}
                    className="h-6 w-8 cursor-pointer border-0 bg-transparent"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() => {
                onChange(DEFAULT_SALES_UI);
                saveSalesUi(DEFAULT_SALES_UI);
              }}
              className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-[12px] font-black text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>استعادة الافتراضي</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-[#0067c0] px-5 py-1.5 text-[12.5px] font-black text-white hover:brightness-110"
            >
              تم
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
