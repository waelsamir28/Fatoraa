"use client";

import { Package, Boxes, X } from "lucide-react";
import { fmt } from "@/lib/format";

export function UnitPickModal({
  productName,
  unitName,
  packUnitName = "دستة / علبة",
  piecePrice,
  packPrice,
  onPickPiece,
  onPickPack,
  onClose,
}: {
  productName: string;
  unitName: string;
  packUnitName?: string;
  piecePrice: number;
  packPrice: number;
  onPickPiece: () => void;
  onPickPack: () => void;
  onClose: () => void;
}) {
  return (
    <div dir="rtl" className="fixed inset-0 z-[150] flex items-center justify-center bg-[#081a2b]/60 p-4" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-[400px] max-w-[94vw] overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-xl">
        <div className="flex h-11 items-center justify-between bg-[#0f2942] px-4 text-white">
          <span className="truncate text-[13.5px] font-black">اختر وحدة البيع — {productName}</span>
          <button type="button" onClick={onClose} className="rounded p-1 hover:bg-white/15">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 p-4">
          <button
            type="button"
            onClick={onPickPiece}
            className="flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-[#0067c0] bg-[#eef5ff] p-4 text-[#0067c0] hover:bg-[#dceafb] transition"
          >
            <Package className="h-7 w-7" />
            <span className="text-[14px] font-black">{unitName || "قطعة"}</span>
            <span className="num text-[12px] font-bold">{fmt(piecePrice)} ج.م</span>
          </button>
          <button
            type="button"
            onClick={onPickPack}
            className="flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-[#0f7b0f] bg-[#eefbee] p-4 text-[#0f7b0f] hover:bg-[#dcf5dc] transition"
          >
            <Boxes className="h-7 w-7" />
            <span className="text-[14px] font-black">{packUnitName}</span>
            <span className="num text-[12px] font-bold">{fmt(packPrice)} ج.م</span>
          </button>
        </div>
      </div>
    </div>
  );
}
