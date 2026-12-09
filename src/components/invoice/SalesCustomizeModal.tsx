"use client";

import { SlidersHorizontal, RotateCcw, X, ArrowUp, ArrowDown, Eye, EyeOff } from "lucide-react";

export type MoneyBoxKey = "prevBalance" | "due" | "remain" | "paid" | "total";

export const MONEY_BOX_LABELS: Record<MoneyBoxKey, string> = {
  prevBalance: "الرصيد السابق",
  due: "المستحق",
  remain: "المتبقي",
  paid: "المدفوع",
  total: "الإجمالي",
};

export interface SalesUiCustom {
  fontScale: number; // 90..130
  rowHeight: "compact" | "normal" | "relaxed";
  dueBg: string;
  remainBg: string;
  paidBg: string;
  totalBg: string;
  prevBalanceBg: string;
  boxWidth: number; // 0 = auto, or 110..260 px
  boxHeight: number; // 44..100 px
  boxBorderColor: string;
  boxBorderWidth: number; // 0..4 px
  labelFontSize: number; // 10..18 px
  valueFontSize: number; // 14..28 px
  labelColor: string;
  valueColor: string;
  boxAlign: "right" | "center" | "left";
  boxOrder: MoneyBoxKey[];
  hiddenBoxes: MoneyBoxKey[];
}

export const DEFAULT_SALES_UI: SalesUiCustom = {
  fontScale: 100,
  rowHeight: "normal",
  dueBg: "#005a9e",
  remainBg: "#fde8e8",
  paidBg: "#107c10",
  totalBg: "#e0f2fe",
  prevBalanceBg: "#fef3c7",
  boxWidth: 0,
  boxHeight: 56,
  boxBorderColor: "#cbd5e1",
  boxBorderWidth: 1,
  labelFontSize: 12,
  valueFontSize: 18,
  labelColor: "#1e293b",
  valueColor: "#0f172a",
  boxAlign: "center",
  boxOrder: ["prevBalance", "due", "remain", "paid", "total"],
  hiddenBoxes: [],
};

export const SALES_UI_KEY = "fatora.sales.ui.v1";

export function loadSalesUi(): SalesUiCustom {
  if (typeof window === "undefined") return DEFAULT_SALES_UI;
  try {
    const raw = localStorage.getItem(SALES_UI_KEY);
    if (!raw) return DEFAULT_SALES_UI;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SALES_UI,
      ...parsed,
      boxOrder: Array.isArray(parsed.boxOrder) && parsed.boxOrder.length ? parsed.boxOrder : DEFAULT_SALES_UI.boxOrder,
      hiddenBoxes: Array.isArray(parsed.hiddenBoxes) ? parsed.hiddenBoxes : [],
    };
  } catch {
    return DEFAULT_SALES_UI;
  }
}

export function saveSalesUi(v: SalesUiCustom) {
  try {
    localStorage.setItem(SALES_UI_KEY, JSON.stringify(v));
  } catch {
    /* ignore */
  }
}

export function SalesCustomizeModal({
  open,
  value,
  onChange,
  onClose,
}: {
  open: boolean;
  value: SalesUiCustom;
  onChange: (next: SalesUiCustom) => void;
  onClose: () => void;
}) {
  if (!open) return null;

  const set = <K extends keyof SalesUiCustom>(key: K, val: SalesUiCustom[K]) => {
    const next = { ...value, [key]: val };
    onChange(next);
    saveSalesUi(next);
  };

  const moveBox = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= value.boxOrder.length) return;
    const nextOrder = [...value.boxOrder];
    const [item] = nextOrder.splice(idx, 1);
    nextOrder.splice(target, 0, item);
    set("boxOrder", nextOrder);
  };

  const toggleHide = (k: MoneyBoxKey) => {
    const exists = value.hiddenBoxes.includes(k);
    set(
      "hiddenBoxes",
      exists ? value.hiddenBoxes.filter((x) => x !== k) : [...value.hiddenBoxes, k],
    );
  };

  const reset = () => {
    onChange(DEFAULT_SALES_UI);
    saveSalesUi(DEFAULT_SALES_UI);
  };

  return (
    <div className="fixed inset-0 z-[140] flex items-center justify-center bg-black/40 p-3" dir="rtl">
      <div className="w-full max-w-[680px] overflow-hidden rounded-2xl border-2 border-[#c9d8ee] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 bg-[#0f2942] px-4 py-3 text-white">
          <div className="flex items-center gap-2 text-[14px] font-black">
            <SlidersHorizontal className="h-4 w-4 text-sky-300" />
            تخصيص شاشة المبيعات وخانات المبالغ
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-white/15">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[75vh] space-y-4 overflow-y-auto p-4 text-[13px]">
          {/* حجم الخط العام وارتفاع الصفوف */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <div className="mb-1 flex items-center justify-between font-bold text-slate-700">
                <span>مقياس خط الشاشة</span>
                <span className="num text-[#0067c0]">{value.fontScale}%</span>
              </div>
              <input
                type="range"
                min={90}
                max={130}
                step={5}
                value={value.fontScale}
                onChange={(e) => set("fontScale", Number(e.target.value))}
                className="w-full accent-[#0067c0]"
              />
            </div>

            <div>
              <div className="mb-1 font-bold text-slate-700">ارتفاع صفوف الجدول</div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    ["compact", "مضغوط"],
                    ["normal", "عادي"],
                    ["relaxed", "مريح"],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => set("rowHeight", k)}
                    className={`rounded-lg border py-1.5 font-bold ${
                      value.rowHeight === k
                        ? "border-[#0067c0] bg-[#e8f2fc] text-[#0067c0]"
                        : "border-slate-200 bg-slate-50 text-slate-600"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* أبعاد ومحاذاة خانات المبالغ */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="mb-2 font-black text-slate-800">أبعاد ومحاذاة وحدود خانات المبالغ</div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <div className="mb-1 flex justify-between text-[11.5px] font-bold text-slate-600">
                  <span>العرض (0=تلقائي)</span>
                  <span className="num">{value.boxWidth}px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={260}
                  step={10}
                  value={value.boxWidth}
                  onChange={(e) => set("boxWidth", Number(e.target.value))}
                  className="w-full accent-[#0067c0]"
                />
              </div>
              <div>
                <div className="mb-1 flex justify-between text-[11.5px] font-bold text-slate-600">
                  <span>الارتفاع</span>
                  <span className="num">{value.boxHeight}px</span>
                </div>
                <input
                  type="range"
                  min={44}
                  max={100}
                  step={4}
                  value={value.boxHeight}
                  onChange={(e) => set("boxHeight", Number(e.target.value))}
                  className="w-full accent-[#0067c0]"
                />
              </div>
              <div>
                <div className="mb-1 flex justify-between text-[11.5px] font-bold text-slate-600">
                  <span>حجم خط الاسم</span>
                  <span className="num">{value.labelFontSize}px</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={18}
                  value={value.labelFontSize}
                  onChange={(e) => set("labelFontSize", Number(e.target.value))}
                  className="w-full accent-[#0067c0]"
                />
              </div>
              <div>
                <div className="mb-1 flex justify-between text-[11.5px] font-bold text-slate-600">
                  <span>حجم خط الرقم</span>
                  <span className="num">{value.valueFontSize}px</span>
                </div>
                <input
                  type="range"
                  min={14}
                  max={28}
                  value={value.valueFontSize}
                  onChange={(e) => set("valueFontSize", Number(e.target.value))}
                  className="w-full accent-[#0067c0]"
                />
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <div className="mb-1 text-[11.5px] font-bold text-slate-600">المحاذاة</div>
                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      ["right", "يمين"],
                      ["center", "وسط"],
                      ["left", "شمال"],
                    ] as const
                  ).map(([k, lbl]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => set("boxAlign", k)}
                      className={`rounded border py-1 text-[11px] font-bold ${
                        value.boxAlign === k
                          ? "border-[#0067c0] bg-[#e8f2fc] text-[#0067c0]"
                          : "border-slate-200 bg-white text-slate-600"
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
              <label className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11.5px] font-bold">
                <span>لون الاسم</span>
                <input type="color" value={value.labelColor} onChange={(e) => set("labelColor", e.target.value)} className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent" />
              </label>
              <label className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11.5px] font-bold">
                <span>لون الرقم</span>
                <input type="color" value={value.valueColor} onChange={(e) => set("valueColor", e.target.value)} className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent" />
              </label>
              <label className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11.5px] font-bold">
                <span>لون الحدود</span>
                <input type="color" value={value.boxBorderColor} onChange={(e) => set("boxBorderColor", e.target.value)} className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent" />
              </label>
            </div>
          </div>

          {/* ألوان الخانات */}
          <div>
            <div className="mb-1.5 font-bold text-slate-700">ألوان خلفيات خانات المبالغ</div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {(
                [
                  ["prevBalanceBg", "الرصيد السابق"],
                  ["dueBg", "المستحق"],
                  ["remainBg", "المتبقي"],
                  ["paidBg", "المدفوع"],
                  ["totalBg", "الإجمالي"],
                ] as const
              ).map(([k, lbl]) => (
                <label
                  key={k}
                  className="flex items-center justify-between rounded-lg border border-slate-200 px-2.5 py-1.5 font-bold text-slate-700"
                >
                  <span>{lbl}</span>
                  <input
                    type="color"
                    value={value[k]}
                    onChange={(e) => set(k, e.target.value)}
                    className="h-7 w-9 cursor-pointer rounded border-0 bg-transparent"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* ترتيب وإخفاء الخانات */}
          <div>
            <div className="mb-1.5 font-bold text-slate-700">ترتيب وإظهار/إخفاء الخانات</div>
            <div className="space-y-1.5">
              {value.boxOrder.map((k, idx) => {
                const hidden = value.hiddenBoxes.includes(k);
                return (
                  <div
                    key={k}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5"
                  >
                    <span className={`font-bold ${hidden ? "text-slate-400 line-through" : "text-slate-800"}`}>
                      {MONEY_BOX_LABELS[k]}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveBox(idx, -1)}
                        disabled={idx === 0}
                        className="rounded border border-slate-200 bg-white p-1 text-slate-600 disabled:opacity-40"
                        title="تحريك لأعلى"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveBox(idx, 1)}
                        disabled={idx === value.boxOrder.length - 1}
                        className="rounded border border-slate-200 bg-white p-1 text-slate-600 disabled:opacity-40"
                        title="تحريك لأسفل"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleHide(k)}
                        className={`rounded border px-2 py-1 text-[11px] font-bold ${
                          hidden
                            ? "border-amber-300 bg-amber-50 text-amber-700"
                            : "border-slate-200 bg-white text-slate-700"
                        }`}
                      >
                        {hidden ? (
                          <span className="flex items-center gap-1"><EyeOff className="h-3.5 w-3.5" /> مخفي</span>
                        ) : (
                          <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> ظاهر</span>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2.5">
          <button
            type="button"
            onClick={reset}
            className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[12px] font-bold text-slate-700 hover:bg-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            استعادة الافتراضي
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#0067c0] px-5 py-1.5 text-[12.5px] font-black text-white hover:bg-[#0057a5]"
          >
            تم
          </button>
        </div>
      </div>
    </div>
  );
}
